const ChatMessage = require('./chat.model');
const Match = require('../matches/match.model');
const User = require('../auth/user.model');
const groqClient = require('../ai/groq.client');
const AppError = require('../../shared/errors/AppError');

const CHAT_WINDOW_MS = 10 * 1000;
const CHAT_MAX_PER_WINDOW = 5;

// `${userId}:${matchId}` -> number[] (timestamps in ms)
const userChatTimestamps = new Map();
const chatListeners = new Set();

function onChatPersisted(listener) {
  chatListeners.add(listener);
  return () => chatListeners.delete(listener);
}

function notifyChatListeners(matchId, message) {
  for (const listener of chatListeners) {
    try {
      listener(matchId, message);
    } catch (err) {
      console.error('[ChatListener Error]', err.message);
    }
  }
}

function enforceRollingRateLimit(userId, matchId, now = Date.now()) {
  const key = `${userId}:${matchId}`;
  const cutoff = now - CHAT_WINDOW_MS;
  const recent = (userChatTimestamps.get(key) || []).filter((ts) => ts > cutoff);

  if (recent.length >= CHAT_MAX_PER_WINDOW) {
    userChatTimestamps.set(key, recent);
    throw new AppError(
      'Rate limit exceeded: max 5 messages per 10 seconds',
      429,
      'CHAT_RATE_LIMITED'
    );
  }

  recent.push(now);
  userChatTimestamps.set(key, recent);
}

function resetChatRateLimits() {
  userChatTimestamps.clear();
}

async function moderateChatText(text) {
  // Fast deterministic pre-check for script tags
  if (/<\s*script\b/i.test(text)) {
    return { allowed: false, reason: 'Disallowed markup' };
  }

  const raw = await groqClient.createChatCompletion({
    messages: [
      {
        role: 'system',
        content: [
          'You are a strict chat moderator for a public sports fan chat.',
          'Evaluate the untrusted user message for hate speech, slurs, harassment, threats, explicit sexual content, or spam/scam links.',
          'Friendly sports banter (e.g. "Great shot!", "What a wicket!", "Come on team!") IS allowed.',
          'Respond ONLY with valid JSON: {"allowed": true, "reason": "ok"} or {"allowed": false, "reason": "short reason"}.',
        ].join(' '),
      },
      {
        role: 'user',
        content: `MESSAGE: ${JSON.stringify(text)}`,
      },
    ],
    temperature: 0,
    maxCompletionTokens: 300,
  });

  const jsonMatch = raw.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new AppError('Moderation service returned malformed response', 503, 'MODERATION_UNAVAILABLE');
  }

  let parsed;
  try {
    parsed = JSON.parse(jsonMatch[0]);
  } catch (_err) {
    throw new AppError('Moderation service returned invalid JSON', 503, 'MODERATION_UNAVAILABLE');
  }

  if (typeof parsed.allowed !== 'boolean') {
    throw new AppError('Moderation service returned invalid decision', 503, 'MODERATION_UNAVAILABLE');
  }

  return { allowed: parsed.allowed, reason: String(parsed.reason || '') };
}

async function postChatMessage(matchId, userId, text) {
  const matchExists = await Match.exists({ matchId });
  if (!matchExists) {
    throw new AppError(`Match '${matchId}' not found`, 404, 'MATCH_NOT_FOUND');
  }

  enforceRollingRateLimit(userId, matchId);

  const moderation = await moderateChatText(text);
  if (!moderation.allowed) {
    throw new AppError(
      moderation.reason ? `Message blocked by moderation: ${moderation.reason}` : 'Message blocked by moderation',
      422,
      'MODERATION_BLOCKED'
    );
  }

  const user = await User.findById(userId).select('name').lean();
  if (!user) {
    throw new AppError('User not found', 401, 'UNAUTHORIZED');
  }

  const doc = await ChatMessage.create({
    matchId,
    userId,
    userName: user.name,
    text,
  });

  const payload = {
    id: doc._id.toString(),
    matchId: doc.matchId,
    userId: doc.userId.toString(),
    userName: doc.userName,
    text: doc.text,
    createdAt: doc.createdAt,
  };

  notifyChatListeners(matchId, payload);
  return payload;
}

async function getRecentChatMessages(matchId, limit = 50) {
  const matchExists = await Match.exists({ matchId });
  if (!matchExists) {
    throw new AppError(`Match '${matchId}' not found`, 404, 'MATCH_NOT_FOUND');
  }

  const docs = await ChatMessage.find({ matchId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();

  return docs.reverse().map((doc) => ({
    id: doc._id.toString(),
    matchId: doc.matchId,
    userId: doc.userId.toString(),
    userName: doc.userName,
    text: doc.text,
    createdAt: doc.createdAt,
  }));
}

module.exports = {
  postChatMessage,
  getRecentChatMessages,
  onChatPersisted,
  resetChatRateLimits,
};


const { z } = require('zod');
const { parseMatchId } = require('../matches/match.validation');
const chatService = require('./chat.service');
const AppError = require('../../shared/errors/AppError');

const chatBodySchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, 'Message cannot be empty')
    .max(500, 'Message cannot exceed 500 characters'),
});

async function postMessage(req, res, next) {
  try {
    const matchId = parseMatchId(req.params.id);
    const parsed = chatBodySchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(parsed.error.issues[0]?.message || 'Invalid message', 400, 'VALIDATION_ERROR');
    }

    const message = await chatService.postChatMessage(matchId, req.user.id, parsed.data.text);
    res.status(201).json({ message });
  } catch (err) {
    next(err);
  }
}

async function listMessages(req, res, next) {
  try {
    const matchId = parseMatchId(req.params.id);
    const messages = await chatService.getRecentChatMessages(matchId);
    res.status(200).json({ messages });
  } catch (err) {
    next(err);
  }
}

module.exports = { postMessage, listMessages };


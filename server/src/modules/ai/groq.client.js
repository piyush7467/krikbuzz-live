const Groq = require('groq-sdk');
const { env } = require('../../config/env');
const AppError = require('../../shared/errors/AppError');

let groqClient = null;

function getGroqClient() {
  if (!env.groqApiKey) {
    throw new AppError('AI provider is not configured', 503, 'AI_UNAVAILABLE');
  }
  if (!groqClient) {
    groqClient = new Groq({ apiKey: env.groqApiKey });
  }
  return groqClient;
}

/**
 * Calls Groq chat completions with a strict timeout.
 */
async function createChatCompletion({
  messages,
  temperature = 0.3,
  maxCompletionTokens = 256,
  timeoutMs = env.groqTimeoutMs,
}) {
  const client = getGroqClient();

  let timeoutHandle;
  const timeoutPromise = new Promise((_, reject) => {
    timeoutHandle = setTimeout(() => {
      reject(new AppError('AI provider request timed out', 504, 'AI_TIMEOUT'));
    }, timeoutMs);
  });

  try {
    const payload = {
      model: env.groqModel,
      messages,
      temperature,
      max_completion_tokens: maxCompletionTokens,
    };
    if (env.groqModel.includes('gpt-oss')) {
      payload.reasoning_effort = 'low';
    }

    const completionPromise = client.chat.completions.create(payload);

    const response = await Promise.race([completionPromise, timeoutPromise]);
    const content = response?.choices?.[0]?.message?.content;
    if (typeof content !== 'string' || !content.trim()) {
      throw new AppError('AI provider returned empty response', 502, 'AI_MALFORMED');
    }
    return content.trim();
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError('AI provider request failed', 503, 'AI_UNAVAILABLE');
  } finally {
    clearTimeout(timeoutHandle);
  }
}

module.exports = { createChatCompletion };


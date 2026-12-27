const Groq = require('groq-sdk');
const { env } = require('../../config/env');
const AppError = require('../../shared/errors/AppError');

const FALLBACK_MODEL = 'openai/gpt-oss-20b';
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

async function runSingleCompletion(client, model, messages, temperature, maxCompletionTokens) {
  const payload = {
    model,
    messages,
    temperature,
    max_completion_tokens: maxCompletionTokens,
  };
  if (model.includes('gpt-oss')) {
    payload.reasoning_effort = 'low';
  }
  return client.chat.completions.create(payload);
}

/**
 * Calls Groq chat completions with a strict timeout and automatic 429 fallback.
 */
async function createChatCompletion({
  messages,
  temperature = 0.3,
  maxCompletionTokens = 256,
  timeoutMs = env.groqTimeoutMs,
  model = env.groqModel,
}) {
  const client = getGroqClient();

  let timeoutHandle;
  const timeoutPromise = new Promise((_, reject) => {
    timeoutHandle = setTimeout(() => {
      reject(new AppError('AI provider request timed out', 504, 'AI_TIMEOUT'));
    }, timeoutMs);
  });

  try {
    const attemptWithFallback = async () => {
      try {
        return await runSingleCompletion(client, model, messages, temperature, maxCompletionTokens);
      } catch (err) {
        if (err?.status === 429 && model !== FALLBACK_MODEL) {
          return await runSingleCompletion(
            client,
            FALLBACK_MODEL,
            messages,
            temperature,
            maxCompletionTokens
          );
        }
        throw err;
      }
    };

    const response = await Promise.race([attemptWithFallback(), timeoutPromise]);
    const content = response?.choices?.[0]?.message?.content;
    if (typeof content !== 'string' || !content.trim()) {
      throw new AppError('AI provider returned empty response', 502, 'AI_MALFORMED');
    }
    return content.trim();
  } catch (err) {
    if (err instanceof AppError) throw err;
    if (err?.status === 429) {
      throw new AppError('AI provider rate limit reached; please try again shortly.', 429, 'AI_RATE_LIMITED');
    }
    throw new AppError('AI provider request failed', 503, 'AI_UNAVAILABLE');
  } finally {
    clearTimeout(timeoutHandle);
  }
}

module.exports = { createChatCompletion };

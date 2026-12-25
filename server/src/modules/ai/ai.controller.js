const { z } = require('zod');
const { parseMatchId } = require('../matches/match.validation');
const { askMatch } = require('./ask.service');
const AppError = require('../../shared/errors/AppError');

const askSchema = z.object({
  question: z.string().trim().min(2, 'Question is too short').max(300, 'Question is too long'),
});

async function handleAskMatch(req, res, next) {
  try {
    const matchId = parseMatchId(req.params.id);
    const parsed = askSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(parsed.error.issues[0]?.message || 'Invalid question', 400, 'VALIDATION_ERROR');
    }

    const result = await askMatch(matchId, parsed.data.question);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

module.exports = { handleAskMatch };


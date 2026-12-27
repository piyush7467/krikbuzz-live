const { z } = require('zod');
const AppError = require('../../shared/errors/AppError');

const matchIdSchema = z
  .string()
  .trim()
  .min(1, 'Match ID is required')
  .max(64)
  .regex(/^[a-zA-Z0-9_-]+$/, 'Invalid match ID format');

const sinceQuerySchema = z
  .string()
  .regex(/^\d+$/, 'since must be a non-negative integer')
  .transform((val) => Number.parseInt(val, 10));

const simulateBodySchema = z
  .object({
    action: z.enum(['step', 'start', 'stop', 'configure']).default('step'),
    teamACode: z.string().trim().min(2).max(5).optional(),
    teamBCode: z.string().trim().min(2).max(5).optional(),
    teamAXI: z.array(z.string().trim().min(1)).max(11).optional(),
    teamBXI: z.array(z.string().trim().min(1)).max(11).optional(),
  })
  .default({ action: 'step' });

function parseMatchId(rawId) {
  const result = matchIdSchema.safeParse(rawId);
  if (!result.success) {
    throw new AppError(result.error.issues[0]?.message || 'Invalid match ID', 400, 'INVALID_MATCH_ID');
  }
  return result.data;
}

function parseSinceQuery(rawSince) {
  if (rawSince === undefined || rawSince === '') {
    return 0;
  }
  if (typeof rawSince !== 'string') {
    throw new AppError('since must be a non-negative integer', 400, 'INVALID_SINCE');
  }
  const result = sinceQuerySchema.safeParse(rawSince);
  if (!result.success) {
    throw new AppError('since must be a non-negative integer', 400, 'INVALID_SINCE');
  }
  return result.data;
}

function parseSimulateBody(body) {
  const result = simulateBodySchema.safeParse(body || {});
  if (!result.success) {
    throw new AppError('Invalid simulate action', 400, 'VALIDATION_ERROR');
  }
  return result.data;
}

module.exports = { parseMatchId, parseSinceQuery, parseSimulateBody };


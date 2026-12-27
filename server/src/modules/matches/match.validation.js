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

const createMatchSchema = z.object({
  matchId: matchIdSchema.optional(),
  title: z.string().trim().min(3, 'Match title is required').max(140),
  format: z.enum(['T20', 'ODI', 'Test']).default('T20'),
  venue: z.string().trim().min(2, 'Venue is required').max(120),
  competition: z.string().trim().min(2).max(120).default('International Series'),
  teamACode: z.string().trim().min(2).max(5),
  teamBCode: z.string().trim().min(2).max(5),
  teamAXI: z.array(z.string().trim().min(1)).max(11).optional(),
  teamBXI: z.array(z.string().trim().min(1)).max(11).optional(),
  captainA: z.string().trim().max(80).optional(),
  captainB: z.string().trim().max(80).optional(),
  keeperA: z.string().trim().max(80).optional(),
  keeperB: z.string().trim().max(80).optional(),
  scheduledAt: z.string().datetime().optional().nullable(),
  timezone: z.string().trim().max(64).default('UTC'),
  isSimulated: z.boolean().default(true),
  status: z.enum(['scheduled', 'live', 'completed']).default('scheduled'),
});

const updateMatchSchema = createMatchSchema.partial().extend({
  result: z.string().trim().max(200).optional(),
  winner: z.string().trim().max(80).optional(),
});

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

function parseCreateMatchBody(body) {
  const result = createMatchSchema.safeParse(body || {});
  if (!result.success) {
    throw new AppError(result.error.issues[0]?.message || 'Invalid match payload', 400, 'VALIDATION_ERROR');
  }
  return result.data;
}

function parseUpdateMatchBody(body) {
  const result = updateMatchSchema.safeParse(body || {});
  if (!result.success) {
    throw new AppError(result.error.issues[0]?.message || 'Invalid match update payload', 400, 'VALIDATION_ERROR');
  }
  return result.data;
}

module.exports = {
  parseMatchId,
  parseSinceQuery,
  parseSimulateBody,
  parseCreateMatchBody,
  parseUpdateMatchBody,
};

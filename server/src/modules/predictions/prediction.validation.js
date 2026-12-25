const { z } = require('zod');
const { PREDICTION_BUCKETS } = require('./prediction.model');
const AppError = require('../../shared/errors/AppError');

const createPredictionSchema = z.object({
  innings: z.number().int().min(1).max(4),
  over: z.number().int().min(0).max(50),
  bucket: z.enum(PREDICTION_BUCKETS, {
    errorMap: () => ({ message: 'Bucket must be one of: 0-5, 6-10, 11+' }),
  }),
});

function parsePredictionBody(body) {
  const result = createPredictionSchema.safeParse(body);
  if (!result.success) {
    throw new AppError(
      result.error.issues[0]?.message || 'Invalid prediction payload',
      400,
      'VALIDATION_ERROR'
    );
  }
  return result.data;
}

module.exports = { parsePredictionBody };


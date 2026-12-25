const { Prediction } = require('../predictions/prediction.model');
const Match = require('../matches/match.model');
const AppError = require('../../shared/errors/AppError');

async function getLeaderboard(matchId) {
  const matchExists = await Match.exists({ matchId });
  if (!matchExists) {
    throw new AppError(`Match '${matchId}' not found`, 404, 'MATCH_NOT_FOUND');
  }

  const rows = await Prediction.aggregate([
    { $match: { matchId } },
    {
      $group: {
        _id: '$userId',
        points: { $sum: '$pointsAwarded' },
        lastScoredAt: { $max: '$scoredAt' },
      },
    },
    {
      $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: '_id',
        as: 'user',
      },
    },
    { $unwind: '$user' },
    {
      $project: {
        _id: 0,
        userId: { $toString: '$_id' },
        name: '$user.name',
        points: 1,
        lastScoredAt: 1,
      },
    },
    {
      $sort: {
        points: -1,
        lastScoredAt: 1,
        userId: 1,
      },
    },
  ]);

  return rows.map((row, index) => ({
    rank: index + 1,
    userId: row.userId,
    name: row.name,
    points: row.points,
  }));
}

module.exports = { getLeaderboard };

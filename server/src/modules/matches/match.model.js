const mongoose = require('mongoose');

const matchSchema = new mongoose.Schema(
  {
    matchId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    teamA: {
      type: String,
      required: true,
      trim: true,
    },
    teamB: {
      type: String,
      required: true,
      trim: true,
    },
    teamACode: {
      type: String,
      default: 'IND',
      uppercase: true,
      trim: true,
    },
    teamBCode: {
      type: String,
      default: 'AUS',
      uppercase: true,
      trim: true,
    },
    playingXI: {
      teamA: { type: [String], default: [] },
      teamB: { type: [String], default: [] },
    },
    format: {
      type: String,
      enum: ['T20', 'ODI', 'Test'],
      default: 'T20',
      required: true,
    },
    venue: {
      type: String,
      default: 'Krikbuzz Arena',
      trim: true,
    },
    competition: {
      type: String,
      default: 'International Series',
      trim: true,
    },
    scheduledAt: {
      type: Date,
      default: null,
    },
    timezone: {
      type: String,
      default: 'UTC',
      trim: true,
    },
    captainA: { type: String, default: '', trim: true },
    captainB: { type: String, default: '', trim: true },
    keeperA: { type: String, default: '', trim: true },
    keeperB: { type: String, default: '', trim: true },
    result: { type: String, default: '', trim: true },
    winner: { type: String, default: '', trim: true },
    status: {
      type: String,
      enum: ['scheduled', 'live', 'completed'],
      default: 'live',
      required: true,
    },
    isSimulated: {
      type: Boolean,
      default: false,
      required: true,
    },
    currentInnings: {
      type: Number,
      default: 1,
      min: 1,
    },
    lastSeq: {
      type: Number,
      default: 0,
      min: 0,
    },
    score: {
      runs: { type: Number, default: 0, min: 0 },
      wickets: { type: Number, default: 0, min: 0, max: 10 },
      legalBalls: { type: Number, default: 0, min: 0 },
      overs: { type: String, default: '0.0' },
      runRate: { type: Number, default: 0, min: 0 },
    },
    targetRuns: {
      type: Number,
      default: null,
    },
    striker: { type: String, default: '' },
    nonStriker: { type: String, default: '' },
    bowler: { type: String, default: '' },
    inningsSummaries: {
      type: [
        {
          innings: { type: Number, required: true },
          battingTeam: { type: String, default: '' },
          score: {
            runs: { type: Number, default: 0 },
            wickets: { type: Number, default: 0 },
            overs: { type: String, default: '0.0' },
            runRate: { type: Number, default: 0 },
          },
          highlights: { type: [String], default: [] },
          generatedAt: { type: Date, default: Date.now },
        },
      ],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

matchSchema.index({ status: 1, scheduledAt: 1 });
matchSchema.index({ teamACode: 1, teamBCode: 1 });

const Match = mongoose.model('Match', matchSchema);

module.exports = Match;


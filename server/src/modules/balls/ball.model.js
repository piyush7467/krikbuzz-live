const mongoose = require('mongoose');

const ballSchema = new mongoose.Schema(
  {
    matchId: {
      type: String,
      required: true,
      trim: true,
    },
    seq: {
      type: Number,
      required: true,
      min: 1,
    },
    innings: {
      type: Number,
      required: true,
      min: 1,
    },
    over: {
      type: Number,
      required: true,
      min: 0,
    },
    ball: {
      type: Number,
      required: true,
      min: 1,
    },
    runs: {
      type: Number,
      required: true,
      min: 0,
    },
    batterRuns: {
      type: Number,
      default: 0,
      min: 0,
    },
    extras: {
      type: Number,
      default: 0,
      min: 0,
    },
    extraType: {
      type: String,
      enum: ['none', 'wide', 'no_ball', 'bye', 'leg_bye'],
      default: 'none',
    },
    isLegal: {
      type: Boolean,
      required: true,
    },
    wicket: {
      type: Boolean,
      default: false,
      required: true,
    },
    dismissalType: {
      type: String,
      enum: ['none', 'bowled', 'caught', 'lbw', 'run_out', 'stumped', 'hit_wicket'],
      default: 'none',
    },
    batter: {
      type: String,
      default: '',
      trim: true,
    },
    bowler: {
      type: String,
      default: '',
      trim: true,
    },
    commentary: {
      type: String,
      default: '',
      trim: true,
    },
    isSimulated: {
      type: Boolean,
      default: false,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

ballSchema.index({ matchId: 1, seq: 1 }, { unique: true });

const Ball = mongoose.model('Ball', ballSchema);

module.exports = Ball;


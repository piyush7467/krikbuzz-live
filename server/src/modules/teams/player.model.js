const mongoose = require('mongoose');

const PLAYER_ROLES = ['Batter', 'Bowler', 'All-Rounder', 'Wicket-Keeper'];

const playerSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    teamCode: { type: String, required: true, uppercase: true, trim: true, index: true },
    country: { type: String, required: true, trim: true },
    imageUrl: { type: String, default: '', trim: true },
    role: { type: String, enum: PLAYER_ROLES, required: true },
    battingStyle: { type: String, required: true, trim: true },
    bowlingStyle: { type: String, default: 'None', trim: true },
  },
  { timestamps: true }
);

playerSchema.index({ teamCode: 1, fullName: 1 }, { unique: true });

const Player = mongoose.model('Player', playerSchema);

module.exports = { Player, PLAYER_ROLES };


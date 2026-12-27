const mongoose = require('mongoose');

const teamSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    shortCode: { type: String, required: true, unique: true, uppercase: true, trim: true },
    flag: { type: String, default: '', trim: true },
    primaryColor: { type: String, default: '#10B981', trim: true },
  },
  { timestamps: true }
);

const Team = mongoose.model('Team', teamSchema);

module.exports = Team;


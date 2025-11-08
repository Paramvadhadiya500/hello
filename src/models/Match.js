const mongoose = require('mongoose');

const matchSchema = new mongoose.Schema({
  matchNumber: {
    type: String,
    required: true,
    unique: true
  },
  sportId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Sport',
    required: true
  },
  team1: {
    teamId: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true },
    teamName: String,
    logo: String
  },
  team2: {
    teamId: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true },
    teamName: String,
    logo: String
  },
  venue: { type: String, required: true },
  ground: String,
  matchType: {
    type: String,
    enum: ['league', 'quarter_final', 'semi_final', 'final'],
    default: 'league'
  },
  scheduledDate: { type: Date, required: true },
  scheduledTime: String,
  actualStartTime: Date,
  actualEndTime: Date,
  status: {
    type: String,
    enum: ['upcoming', 'live', 'completed', 'cancelled', 'postponed'],
    default: 'upcoming'
  },
  toss: {
    wonBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Team' },
    decision: String,
    time: Date
  },
  score: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  result: {
    winner: { type: mongoose.Schema.Types.ObjectId, ref: 'Team' },
    winMargin: String,
    isDraw: Boolean,
    manOfTheMatch: {
      playerName: String,
      teamId: { type: mongoose.Schema.Types.ObjectId, ref: 'Team' },
      stats: String
    }
  },
  matchAdmins: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  lastScoreUpdate: Date
}, {
  timestamps: true
});

module.exports = mongoose.model('Match', matchSchema);

// ==========================================
// FILE 11: src/utils/token.js
// Location: src/utils/token.js
// ==========================================
const jwt = require('jsonwebtoken');

exports.generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d'
  });
};

exports.verifyToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    return null;
  }
};

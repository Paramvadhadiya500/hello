const mongoose = require('mongoose');

const teamSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Team name is required'],
    trim: true
  },
  shortName: {
    type: String,
    required: true,
    trim: true,
    uppercase: true
  },
  logo: {
    type: String,
    default: '/logos/default-team.png'
  },
  sportId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Sport',
    required: true
  },
  department: {
    type: String,
    required: true
  },
  captain: {
    name: String,
    rollNumber: String,
    contact: String
  },
  players: [{
    name: String,
    rollNumber: String,
    jerseyNumber: Number,
    position: String
  }],
  matchesPlayed: { type: Number, default: 0 },
  matchesWon: { type: Number, default: 0 },
  matchesLost: { type: Number, default: 0 },
  matchesDraw: { type: Number, default: 0 }
}, {
  timestamps: true
});

module.exports = mongoose.model('Team', teamSchema);
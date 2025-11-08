const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: 6
  },
  username: {
    type: String,
    required: [true, 'Username is required']
  },
  role: {
    type: String,
    enum: ['user', 'super_admin', 'sport_admin', 'match_admin'],
    default: 'user'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  permissions: {
    canCreateSportAdmin: { type: Boolean, default: false },
    canCreateMatchAdmin: { type: Boolean, default: false },
    canCreateMatch: { type: Boolean, default: false },
    canUpdateScore: { type: Boolean, default: false },
    canManageTeams: { type: Boolean, default: false },
    canDeleteMatch: { type: Boolean, default: false },
    canEndMatch: { type: Boolean, default: false },
    canPublishResults: { type: Boolean, default: false }
  },
  assignedSports: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Sport'
  }],
  assignedMatches: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Match'
  }],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('User', userSchema);
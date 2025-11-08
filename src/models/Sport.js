const mongoose = require('mongoose');

const sportSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Sport name is required'],
    unique: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  icon: {
    type: String,
    default: '/icons/default-sport.png'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  scoringType: {
    type: String,
    enum: ['runs_wickets', 'goals', 'points', 'time_based'],
    required: true
  },
  maxPlayersPerTeam: {
    type: Number,
    required: true
  },
  sportAdminId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Sport', sportSchema);


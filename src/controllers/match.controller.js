const Match = require('../models/Match');
const Team = require('../models/Team');
const Sport = require('../models/Sport');
const { getIO } = require('../config/socket');

exports.createMatch = async (req, res) => {
  try {
    const {
      matchNumber,
      sportId,
      team1Id,
      team2Id,
      venue,
      ground,
      scheduledDate,
      scheduledTime,
      matchType
    } = req.body;

    if (!matchNumber || !sportId || !team1Id || !team2Id || !venue || !scheduledDate) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    const sport = await Sport.findById(sportId);
    if (!sport) {
      return res.status(404).json({
        success: false,
        message: 'Sport not found'
      });
    }

    const team1 = await Team.findById(team1Id);
    const team2 = await Team.findById(team2Id);

    if (!team1 || !team2) {
      return res.status(404).json({
        success: false,
        message: 'One or both teams not found'
      });
    }

    if (team1.sportId.toString() !== sportId || team2.sportId.toString() !== sportId) {
      return res.status(400).json({
        success: false,
        message: 'Both teams must belong to the selected sport'
      });
    }

    const match = await Match.create({
      matchNumber,
      sportId,
      team1: {
        teamId: team1._id,
        teamName: team1.name,
        logo: team1.logo
      },
      team2: {
        teamId: team2._id,
        teamName: team2.name,
        logo: team2.logo
      },
      venue,
      ground: ground || '',
      scheduledDate,
      scheduledTime: scheduledTime || '',
      matchType: matchType || 'league',
      status: 'upcoming',
      createdBy: req.user.id
    });

    const populatedMatch = await Match.findById(match._id)
      .populate('sportId', 'name icon scoringType')
      .populate('createdBy', 'username email');

    // Emit Socket.io event
    try {
      const io = getIO();
      io.emit('match-created', {
        success: true,
        message: 'New match created',
        data: populatedMatch
      });
    } catch (socketError) {
      console.log('Socket.io not available:', socketError.message);
    }

    res.status(201).json({
      success: true,
      message: 'Match created successfully',
      data: populatedMatch
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

exports.getAllMatches = async (req, res) => {
  try {
    const { status, sportId, matchType } = req.query;
    const filter = {};
    
    if (status) filter.status = status;
    if (sportId) filter.sportId = sportId;
    if (matchType) filter.matchType = matchType;

    const matches = await Match.find(filter)
      .populate('sportId', 'name icon scoringType')
      .populate('matchAdmins', 'username email')
      .sort({ scheduledDate: -1 });

    res.status(200).json({
      success: true,
      count: matches.length,
      data: matches
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

exports.getMatchById = async (req, res) => {
  try {
    const match = await Match.findById(req.params.id)
      .populate('sportId', 'name icon scoringType')
      .populate('matchAdmins', 'username email')
      .populate('createdBy', 'username email');

    if (!match) {
      return res.status(404).json({
        success: false,
        message: 'Match not found'
      });
    }

    res.status(200).json({
      success: true,
      data: match
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

exports.updateMatchScore = async (req, res) => {
  try {
    const { score } = req.body;

    if (!score) {
      return res.status(400).json({
        success: false,
        message: 'Please provide score data'
      });
    }

    const match = await Match.findById(req.params.id);

    if (!match) {
      return res.status(404).json({
        success: false,
        message: 'Match not found'
      });
    }

    match.score = score;
    match.lastScoreUpdate = new Date();
    
    if (match.status === 'upcoming') {
      match.status = 'live';
      match.actualStartTime = new Date();
    }

    await match.save();

    const updatedMatch = await Match.findById(match._id)
      .populate('sportId', 'name icon scoringType')
      .populate('matchAdmins', 'username email');

    // 🔥 EMIT REAL-TIME SCORE UPDATE
    try {
      const io = getIO();
      io.to(`match-${match._id}`).emit('score-update', {
        success: true,
        message: 'Score updated',
        matchId: match._id,
        score: score,
        status: match.status,
        lastUpdate: match.lastScoreUpdate
      });
      console.log(`📡 Score update emitted for match ${match._id}`);
    } catch (socketError) {
      console.log('Socket.io emit error:', socketError.message);
    }

    res.status(200).json({
      success: true,
      message: 'Score updated successfully',
      data: updatedMatch
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

exports.updateToss = async (req, res) => {
  try {
    const { wonBy, decision } = req.body;

    if (!wonBy || !decision) {
      return res.status(400).json({
        success: false,
        message: 'Please provide toss winner and decision'
      });
    }

    const match = await Match.findById(req.params.id);

    if (!match) {
      return res.status(404).json({
        success: false,
        message: 'Match not found'
      });
    }

    match.toss = {
      wonBy,
      decision,
      time: new Date()
    };

    await match.save();

    const updatedMatch = await Match.findById(match._id)
      .populate('sportId', 'name icon')
      .populate('matchAdmins', 'username email');

    // 🔥 EMIT TOSS UPDATE
    try {
      const io = getIO();
      io.to(`match-${match._id}`).emit('toss-update', {
        success: true,
        message: 'Toss updated',
        matchId: match._id,
        toss: match.toss
      });
    } catch (socketError) {
      console.log('Socket.io emit error:', socketError.message);
    }

    res.status(200).json({
      success: true,
      message: 'Toss updated successfully',
      data: updatedMatch
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

exports.endMatch = async (req, res) => {
  try {
    const { winnerId, winMargin, manOfTheMatch } = req.body;

    const match = await Match.findById(req.params.id);

    if (!match) {
      return res.status(404).json({
        success: false,
        message: 'Match not found'
      });
    }

    match.status = 'completed';
    match.actualEndTime = new Date();
    match.result = {
      winner: winnerId || null,
      winMargin: winMargin || '',
      isDraw: !winnerId,
      manOfTheMatch: manOfTheMatch || {}
    };

    await match.save();

    // Update team statistics
    if (winnerId) {
      await Team.findByIdAndUpdate(winnerId, {
        $inc: { matchesWon: 1, matchesPlayed: 1 }
      });
      
      const loserId = match.team1.teamId.toString() === winnerId.toString() 
        ? match.team2.teamId 
        : match.team1.teamId;
      
      await Team.findByIdAndUpdate(loserId, {
        $inc: { matchesLost: 1, matchesPlayed: 1 }
      });
    } else {
      await Team.findByIdAndUpdate(match.team1.teamId, {
        $inc: { matchesDraw: 1, matchesPlayed: 1 }
      });
      await Team.findByIdAndUpdate(match.team2.teamId, {
        $inc: { matchesDraw: 1, matchesPlayed: 1 }
      });
    }

    const updatedMatch = await Match.findById(match._id)
      .populate('sportId', 'name icon')
      .populate('matchAdmins', 'username email');

    // 🔥 EMIT MATCH END
    try {
      const io = getIO();
      io.to(`match-${match._id}`).emit('match-ended', {
        success: true,
        message: 'Match ended',
        matchId: match._id,
        result: match.result,
        status: 'completed'
      });
    } catch (socketError) {
      console.log('Socket.io emit error:', socketError.message);
    }

    res.status(200).json({
      success: true,
      message: 'Match ended successfully',
      data: updatedMatch
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

exports.deleteMatch = async (req, res) => {
  try {
    const match = await Match.findByIdAndDelete(req.params.id);

    if (!match) {
      return res.status(404).json({
        success: false,
        message: 'Match not found'
      });
    }

    // 🔥 EMIT MATCH DELETED
    try {
      const io = getIO();
      io.emit('match-deleted', {
        success: true,
        message: 'Match deleted',
        matchId: req.params.id
      });
    } catch (socketError) {
      console.log('Socket.io emit error:', socketError.message);
    }

    res.status(200).json({
      success: true,
      message: 'Match deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};
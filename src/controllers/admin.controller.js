const User = require('../models/User');
const bcrypt = require('bcryptjs');

exports.createSportAdmin = async (req, res) => {
  try {
    const { email, password, username, assignedSports } = req.body;

    if (!email || !password || !username) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email, password, and username'
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Email already exists'
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const sportAdmin = await User.create({
      email,
      password: hashedPassword,
      username,
      role: 'sport_admin',
      isActive: true,
      permissions: {
        canCreateMatchAdmin: true,
        canCreateMatch: true,
        canManageTeams: true,
        canDeleteMatch: true,
        canEndMatch: true,
        canPublishResults: true
      },
      assignedSports: assignedSports || [],
      createdBy: req.user.id
    });

    res.status(201).json({
      success: true,
      message: 'Sport admin created successfully',
      data: {
        id: sportAdmin._id,
        email: sportAdmin.email,
        username: sportAdmin.username,
        role: sportAdmin.role,
        assignedSports: sportAdmin.assignedSports
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

exports.createMatchAdmin = async (req, res) => {
  try {
    const { email, password, username } = req.body;

    if (!email || !password || !username) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email, password, and username'
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Email already exists'
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const matchAdmin = await User.create({
      email,
      password: hashedPassword,
      username,
      role: 'match_admin',
      isActive: true,
      permissions: {
        canUpdateScore: true,
        canEndMatch: true
      },
      createdBy: req.user.id
    });

    res.status(201).json({
      success: true,
      message: 'Match admin created successfully',
      data: {
        id: matchAdmin._id,
        email: matchAdmin.email,
        username: matchAdmin.username,
        role: matchAdmin.role
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

exports.getAllAdmins = async (req, res) => {
  try {
    const admins = await User.find({
      role: { $in: ['sport_admin', 'match_admin'] }
    })
    .select('-password')
    .populate('assignedSports', 'name icon')
    .populate('createdBy', 'username email');

    res.status(200).json({
      success: true,
      count: admins.length,
      data: admins
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

exports.assignSportToAdmin = async (req, res) => {
  try {
    const { adminId, sportId } = req.body;

    if (!adminId || !sportId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide adminId and sportId'
      });
    }

    const admin = await User.findById(adminId);
    
    if (!admin) {
      return res.status(404).json({
        success: false,
        message: 'Admin not found'
      });
    }

    if (admin.role !== 'sport_admin') {
      return res.status(400).json({
        success: false,
        message: 'User is not a sport admin'
      });
    }

    if (!admin.assignedSports.includes(sportId)) {
      admin.assignedSports.push(sportId);
      await admin.save();
    }

    const updatedAdmin = await User.findById(adminId)
      .select('-password')
      .populate('assignedSports', 'name icon');

    res.status(200).json({
      success: true,
      message: 'Sport assigned successfully',
      data: updatedAdmin
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

exports.assignMatchToAdmin = async (req, res) => {
  try {
    const { adminId, matchId } = req.body;

    if (!adminId || !matchId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide adminId and matchId'
      });
    }

    const admin = await User.findById(adminId);
    
    if (!admin) {
      return res.status(404).json({
        success: false,
        message: 'Admin not found'
      });
    }

    if (admin.role !== 'match_admin') {
      return res.status(400).json({
        success: false,
        message: 'User is not a match admin'
      });
    }

    if (!admin.assignedMatches.includes(matchId)) {
      admin.assignedMatches.push(matchId);
      await admin.save();
    }

    const updatedAdmin = await User.findById(adminId)
      .select('-password')
      .populate('assignedMatches', 'matchNumber status team1.teamName team2.teamName');

    res.status(200).json({
      success: true,
      message: 'Match assigned successfully',
      data: updatedAdmin
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

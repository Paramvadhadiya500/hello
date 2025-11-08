const Team = require('../models/Team');
const Sport = require('../models/Sport');

exports.createTeam = async (req, res) => {
  try {
    const { name, shortName, sportId, department, captain, players, logo } = req.body;

    if (!name || !shortName || !sportId || !department) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, shortName, sportId, and department'
      });
    }

    const sport = await Sport.findById(sportId);
    if (!sport) {
      return res.status(404).json({
        success: false,
        message: 'Sport not found'
      });
    }

    const team = await Team.create({
      name,
      shortName: shortName.toUpperCase(),
      sportId,
      department,
      captain: captain || {},
      players: players || [],
      logo: logo || '/logos/default-team.png'
    });

    const populatedTeam = await Team.findById(team._id).populate('sportId', 'name icon');

    res.status(201).json({
      success: true,
      message: 'Team created successfully',
      data: populatedTeam
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

exports.getAllTeams = async (req, res) => {
  try {
    const { sportId, department } = req.query;
    const filter = {};
    
    if (sportId) filter.sportId = sportId;
    if (department) filter.department = department;

    const teams = await Team.find(filter)
      .populate('sportId', 'name icon')
      .sort({ name: 1 });

    res.status(200).json({
      success: true,
      count: teams.length,
      data: teams
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

exports.getTeamById = async (req, res) => {
  try {
    const team = await Team.findById(req.params.id)
      .populate('sportId', 'name icon scoringType');

    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found'
      });
    }

    res.status(200).json({
      success: true,
      data: team
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

exports.updateTeam = async (req, res) => {
  try {
    const team = await Team.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('sportId', 'name icon');

    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Team updated successfully',
      data: team
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

exports.deleteTeam = async (req, res) => {
  try {
    const team = await Team.findByIdAndDelete(req.params.id);

    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Team deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};
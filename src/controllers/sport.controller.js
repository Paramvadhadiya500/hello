const Sport = require('../models/Sport');

exports.getAllSports = async (req, res) => {
  try {
    const { isActive } = req.query;
    const filter = isActive !== undefined ? { isActive: isActive === 'true' } : {};

    const sports = await Sport.find(filter)
      .populate('sportAdminId', 'username email')
      .sort({ name: 1 });

    res.status(200).json({
      success: true,
      count: sports.length,
      data: sports
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

exports.getSportById = async (req, res) => {
  try {
    const sport = await Sport.findById(req.params.id)
      .populate('sportAdminId', 'username email');

    if (!sport) {
      return res.status(404).json({
        success: false,
        message: 'Sport not found'
      });
    }

    res.status(200).json({
      success: true,
      data: sport
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};
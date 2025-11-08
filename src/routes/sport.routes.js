const express = require('express');
const router = express.Router();
const { getAllSports, getSportById } = require('../controllers/sport.controller');
const { protect } = require('../middleware/auth.middleware');

router.get('/', getAllSports);
router.get('/:id', getSportById);

module.exports = router;
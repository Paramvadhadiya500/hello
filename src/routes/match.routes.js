const express = require('express');
const router = express.Router();
const {
  createMatch,
  getAllMatches,
  getMatchById,
  updateMatchScore,
  updateToss,
  endMatch,
  deleteMatch
} = require('../controllers/match.controller');
const { protect } = require('../middleware/auth.middleware');
const { authorize, checkPermission } = require('../middleware/role.middleware');

router.get('/', getAllMatches);
router.get('/:id', getMatchById);

router.use(protect);

router.post('/', authorize('super_admin', 'sport_admin'), checkPermission('canCreateMatch'), createMatch);
router.put('/:id/score', authorize('match_admin', 'sport_admin'), checkPermission('canUpdateScore'), updateMatchScore);
router.put('/:id/toss', authorize('match_admin', 'sport_admin'), checkPermission('canUpdateScore'), updateToss);
router.put('/:id/end', authorize('match_admin', 'sport_admin'), checkPermission('canEndMatch'), endMatch);
router.delete('/:id', authorize('super_admin', 'sport_admin'), checkPermission('canDeleteMatch'), deleteMatch);

module.exports = router;
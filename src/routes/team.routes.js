const express = require('express');
const router = express.Router();
const {
  createTeam,
  getAllTeams,
  getTeamById,
  updateTeam,
  deleteTeam
} = require('../controllers/team.controller');
const { protect } = require('../middleware/auth.middleware');
const { authorize, checkPermission } = require('../middleware/role.middleware');

router.get('/', getAllTeams);
router.get('/:id', getTeamById);

router.use(protect);
router.use(authorize('super_admin', 'sport_admin'));

router.post('/', checkPermission('canManageTeams'), createTeam);
router.put('/:id', checkPermission('canManageTeams'), updateTeam);
router.delete('/:id', checkPermission('canManageTeams'), deleteTeam);

module.exports = router;
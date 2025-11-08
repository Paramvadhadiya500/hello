const express = require('express');
const router = express.Router();
const {
  createSportAdmin,
  createMatchAdmin,
  getAllAdmins,
  assignSportToAdmin,
  assignMatchToAdmin
} = require('../controllers/admin.controller');
const { protect } = require('../middleware/auth.middleware');
const { authorize, checkPermission } = require('../middleware/role.middleware');

router.use(protect);

router.post('/sport-admin', authorize('super_admin'), checkPermission('canCreateSportAdmin'), createSportAdmin);
router.post('/match-admin', authorize('super_admin', 'sport_admin'), checkPermission('canCreateMatchAdmin'), createMatchAdmin);
router.get('/all', authorize('super_admin', 'sport_admin'), getAllAdmins);
router.post('/assign-sport', authorize('super_admin'), assignSportToAdmin);
router.post('/assign-match', authorize('super_admin', 'sport_admin'), assignMatchToAdmin);

module.exports = router;
const express = require('express');
const router = express.Router();
const { auth, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/adminController');

router.get('/dashboard', auth, ctrl.dashboard);
router.get('/revenue', auth, authorize('Admin'), ctrl.revenue);
router.get('/rooms/occupancy', auth, ctrl.roomOccupancy);
router.get('/billing/overdue', auth, authorize('Admin', 'Receptionist'), ctrl.overdueBills);

module.exports = router;

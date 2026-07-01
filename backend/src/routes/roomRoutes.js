const express = require('express');
const router = express.Router();
const { auth, authorize } = require('../middleware/auth');
const crudController = require('../controllers/crudController');
const Room = require('../models/Room');

const ctrl = crudController(Room, ['currentPatient']);

router.get('/available', auth, async (req, res) => {
  try {
    const rooms = await Room.find({ status: 'Available' });
    res.json({ success: true, count: rooms.length, data: rooms });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});
router.get('/', auth, ctrl.getAll);
router.get('/:id', auth, ctrl.getOne);
router.post('/', auth, authorize('Admin'), ctrl.create);
router.put('/:id', auth, authorize('Admin', 'Nurse', 'Receptionist'), ctrl.update);
router.delete('/:id', auth, authorize('Admin'), ctrl.remove);

module.exports = router;

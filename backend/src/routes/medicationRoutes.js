const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const crudController = require('../controllers/crudController');
const Medication = require('../models/Medication');

const ctrl = crudController(Medication, ['patient', 'prescribedBy']);

router.get('/patient/:patientId', auth, async (req, res) => {
  try {
    const data = await Medication.find({ patient: req.params.patientId }).populate('prescribedBy');
    res.json({ success: true, count: data.length, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});
router.get('/', auth, ctrl.getAll);
router.get('/:id', auth, ctrl.getOne);
router.post('/', auth, ctrl.create);
router.put('/:id', auth, ctrl.update);
router.delete('/:id', auth, ctrl.remove);

module.exports = router;

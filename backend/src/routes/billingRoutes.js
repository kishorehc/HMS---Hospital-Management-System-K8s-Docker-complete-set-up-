const express = require('express');
const router = express.Router();
const { auth, authorize } = require('../middleware/auth');
const crudController = require('../controllers/crudController');
const Billing = require('../models/Billing');

const ctrl = crudController(Billing, ['patient', 'generatedBy']);

router.get('/patient/:patientId', auth, async (req, res) => {
  try {
    const data = await Billing.find({ patient: req.params.patientId });
    res.json({ success: true, count: data.length, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/:id/pay', auth, async (req, res) => {
  try {
    const { paymentMethod } = req.body;
    const bill = await Billing.findByIdAndUpdate(
      req.params.id,
      { paymentStatus: 'Paid', paymentMethod, paidDate: new Date() },
      { new: true }
    );
    if (!bill) return res.status(404).json({ success: false, message: 'Bill not found' });
    res.json({ success: true, data: bill });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.get('/', auth, ctrl.getAll);
router.get('/:id', auth, ctrl.getOne);
router.post('/', auth, authorize('Admin', 'Receptionist'), (req, res, next) => {
  req.body.generatedBy = req.user._id;
  next();
}, ctrl.create);
router.put('/:id', auth, authorize('Admin', 'Receptionist'), ctrl.update);
router.delete('/:id', auth, authorize('Admin'), ctrl.remove);

module.exports = router;

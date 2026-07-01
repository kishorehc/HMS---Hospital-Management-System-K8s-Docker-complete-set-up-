const express = require('express');
const router = express.Router();
const { auth, authorize } = require('../middleware/auth');
const crudController = require('../controllers/crudController');
const Patient = require('../models/Patient');

const ctrl = crudController(Patient, ['assignedDoctor', 'diagnosis', 'medications']);

router.get('/', auth, ctrl.getAll);
router.get('/:id', auth, ctrl.getOne);
router.post('/', auth, authorize('Admin', 'Doctor', 'Nurse', 'Receptionist'), ctrl.create);
router.put('/:id', auth, authorize('Admin', 'Doctor', 'Nurse', 'Receptionist'), ctrl.update);
router.delete('/:id', auth, authorize('Admin'), ctrl.remove);

module.exports = router;

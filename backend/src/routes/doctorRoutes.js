const express = require('express');
const router = express.Router();
const { auth, authorize } = require('../middleware/auth');
const crudController = require('../controllers/crudController');
const Doctor = require('../models/Doctor');

const ctrl = crudController(Doctor, ['patients']);

router.get('/', auth, ctrl.getAll);
router.get('/:id', auth, ctrl.getOne);
router.post('/', auth, authorize('Admin'), ctrl.create);
router.put('/:id', auth, authorize('Admin'), ctrl.update);
router.delete('/:id', auth, authorize('Admin'), ctrl.remove);

module.exports = router;

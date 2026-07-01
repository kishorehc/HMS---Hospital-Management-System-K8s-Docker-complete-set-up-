const express = require('express');
const router = express.Router();
const { auth, authorize } = require('../middleware/auth');
const crudController = require('../controllers/crudController');
const User = require('../models/User');

const ctrl = crudController(User);

router.use(auth, authorize('Admin'));
router.get('/', ctrl.getAll);
router.get('/:id', ctrl.getOne);
router.post('/', ctrl.create);
router.put('/:id', ctrl.update);
router.put('/:id/permissions', async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { permissions: req.body.permissions },
      { new: true, runValidators: true }
    );
    res.json({ success: true, data: user });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});
router.delete('/:id', ctrl.remove);

module.exports = router;

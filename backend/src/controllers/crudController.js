// Generic CRUD factory to avoid repeating boilerplate across resources.
const crudController = (Model, populateFields = []) => ({
  getAll: async (req, res) => {
    try {
      const { page = 1, limit = 20, ...filters } = req.query;
      const query = {};
      Object.keys(filters).forEach((key) => {
        if (filters[key]) query[key] = filters[key];
      });

      let q = Model.find(query)
        .skip((page - 1) * limit)
        .limit(Number(limit))
        .sort({ createdAt: -1 });

      populateFields.forEach((f) => { q = q.populate(f); });

      const [data, total] = await Promise.all([q, Model.countDocuments(query)]);

      res.json({ success: true, count: data.length, total, page: Number(page), data });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getOne: async (req, res) => {
    try {
      let q = Model.findById(req.params.id);
      populateFields.forEach((f) => { q = q.populate(f); });
      const doc = await q;
      if (!doc) return res.status(404).json({ success: false, message: 'Not found' });
      res.json({ success: true, data: doc });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  create: async (req, res) => {
    try {
      const doc = await Model.create(req.body);
      res.status(201).json({ success: true, data: doc });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },

  update: async (req, res) => {
    try {
      const doc = await Model.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true
      });
      if (!doc) return res.status(404).json({ success: false, message: 'Not found' });
      res.json({ success: true, data: doc });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },

  remove: async (req, res) => {
    try {
      const doc = await Model.findByIdAndDelete(req.params.id);
      if (!doc) return res.status(404).json({ success: false, message: 'Not found' });
      res.json({ success: true, message: 'Deleted successfully' });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
});

module.exports = crudController;

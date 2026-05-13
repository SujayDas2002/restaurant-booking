const router = require('express').Router();
const Restaurant = require('../models/Restaurant');
const auth = require('../middleware/auth');
const requireRole = require('../middleware/role');

router.get('/', async (req, res) => {
  try {
    const { cuisine, search } = req.query;
    const filter = {};
    if (cuisine) filter.cuisine = new RegExp(cuisine, 'i');
    if (search) filter.name = new RegExp(search, 'i');
    res.json(await Restaurant.find(filter).sort('-createdAt'));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const r = await Restaurant.findById(req.params.id);
    if (!r) return res.status(404).json({ message: 'Not found' });
    res.json(r);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', auth, requireRole('admin'), async (req, res) => {
  try {
    const r = await Restaurant.create({ ...req.body, admin: req.user.id });
    res.status(201).json(r);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/:id', auth, requireRole('admin'), async (req, res) => {
  try {
    const r = await Restaurant.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!r) return res.status(404).json({ message: 'Not found' });
    res.json(r);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/:id', auth, requireRole('admin'), async (req, res) => {
  try {
    await Restaurant.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

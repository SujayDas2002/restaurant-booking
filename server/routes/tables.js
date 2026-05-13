const router = require('express').Router();
const Table = require('../models/Table');
const Booking = require('../models/Booking');
const auth = require('../middleware/auth');
const requireRole = require('../middleware/role');

// GET /api/tables?restaurant=id
router.get('/', async (req, res) => {
  try {
    res.json(await Table.find({ restaurant: req.query.restaurant }));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/tables/available?restaurant=&date=&time=&partySize=
router.get('/available', async (req, res) => {
  try {
    const { restaurant, date, time, partySize } = req.query;
    const tables = await Table.find({
      restaurant,
      capacity: { $gte: Number(partySize) },
      timeSlots: time,
    });

    const bookedIds = await Booking.find({
      restaurant,
      date,
      time,
      status: { $ne: 'cancelled' },
    }).distinct('table');

    const available = tables.filter(
      (t) => !bookedIds.some((id) => id.toString() === t._id.toString())
    );
    res.json(available);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', auth, requireRole('admin'), async (req, res) => {
  try {
    res.status(201).json(await Table.create(req.body));
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/:id', auth, requireRole('admin'), async (req, res) => {
  try {
    const t = await Table.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!t) return res.status(404).json({ message: 'Not found' });
    res.json(t);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/:id', auth, requireRole('admin'), async (req, res) => {
  try {
    await Table.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

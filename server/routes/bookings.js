const router = require('express').Router();
const OpenAI = require('openai');
const Booking = require('../models/Booking');
const Table = require('../models/Table');
const MenuItem = require('../models/MenuItem');
const auth = require('../middleware/auth');
const requireRole = require('../middleware/role');

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// ─── AI prompt ────────────────────────────────────────────────────────────────
const SYSTEM_PROMPT = `You are a culinary concierge. Given the restaurant menu and the customer's current mood or craving, recommend exactly 3 dishes.

Respond with JSON matching this schema exactly:
{
  "recommendations": [
    { "dish": "<dish name>", "reason": "<one sentence why it fits their mood>" },
    { "dish": "<dish name>", "reason": "<one sentence why it fits their mood>" },
    { "dish": "<dish name>", "reason": "<one sentence why it fits their mood>" }
  ]
}`;

async function getAIRecommendations(menuItems, moodDescription) {
  const menuText = menuItems
    .map((m) => `- ${m.name} (${m.category}): ${m.description} — $${m.price}`)
    .join('\n');

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o',
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      {
        role: 'user',
        content: `Menu:\n${menuText}\n\nCustomer's mood: "${moodDescription}"`,
      },
    ],
  });

  const parsed = JSON.parse(completion.choices[0].message.content);
  return (parsed.recommendations || []).slice(0, 3);
}
// ──────────────────────────────────────────────────────────────────────────────

// POST /api/bookings  — customer creates a booking
router.post('/', auth, requireRole('customer'), async (req, res) => {
  try {
    const { restaurant, table, date, time, partySize, moodDescription } = req.body;

    const tableDoc = await Table.findOne({ _id: table, restaurant });
    if (!tableDoc) return res.status(404).json({ message: 'Table not found' });

    if (partySize > tableDoc.capacity)
      return res.status(400).json({ message: 'Party size exceeds table capacity' });

    if (!tableDoc.timeSlots.includes(time))
      return res.status(400).json({ message: 'Time slot not available for this table' });

    const conflict = await Booking.findOne({ table, date, time, status: { $ne: 'cancelled' } });
    if (conflict)
      return res.status(409).json({ message: 'Table already booked for that date/time' });

    let aiRecommendations = [];
    if (moodDescription?.trim()) {
      const menuItems = await MenuItem.find({ restaurant });
      if (menuItems.length > 0)
        aiRecommendations = await getAIRecommendations(menuItems, moodDescription);
    }

    const booking = await Booking.create({
      customer: req.user.id,
      restaurant,
      table,
      date,
      time,
      partySize,
      moodDescription: moodDescription || '',
      aiRecommendations,
    });

    res.status(201).json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/bookings/mine  — customer's own bookings
router.get('/mine', auth, requireRole('customer'), async (req, res) => {
  try {
    const bookings = await Booking.find({ customer: req.user.id })
      .populate('restaurant', 'name address cuisine')
      .populate('table', 'tableNumber capacity')
      .sort('-createdAt');
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/bookings  — admin: all bookings
router.get('/', auth, requireRole('admin'), async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('customer', 'name email')
      .populate('restaurant', 'name')
      .populate('table', 'tableNumber capacity')
      .sort('-createdAt');
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/bookings/:id/status  — admin: confirm or cancel
router.patch('/:id/status', auth, requireRole('admin'), async (req, res) => {
  try {
    const { status } = req.body;
    if (!['confirmed', 'cancelled'].includes(status))
      return res.status(400).json({ message: 'Status must be confirmed or cancelled' });

    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!booking) return res.status(404).json({ message: 'Not found' });
    res.json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

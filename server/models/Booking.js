const mongoose = require('mongoose');

const recommendationSchema = new mongoose.Schema(
  { dish: String, reason: String },
  { _id: false }
);

const bookingSchema = new mongoose.Schema({
  customer:           { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  restaurant:         { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  table:              { type: mongoose.Schema.Types.ObjectId, ref: 'Table', required: true },
  date:               { type: String, required: true }, // "YYYY-MM-DD"
  time:               { type: String, required: true }, // "HH:MM"
  partySize:          { type: Number, required: true, min: 1 },
  status:             { type: String, enum: ['pending', 'confirmed', 'cancelled'], default: 'pending' },
  moodDescription:    { type: String, default: '' },
  aiRecommendations:  [recommendationSchema],
}, { timestamps: true });

module.exports = mongoose.model('Booking', bookingSchema);

const mongoose = require('mongoose');

const tableSchema = new mongoose.Schema({
  restaurant:  { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  tableNumber: { type: String, required: true },
  capacity:    { type: Number, required: true, min: 1 },
  timeSlots:   [{ type: String }], // e.g. ["12:00","13:00","19:00"]
}, { timestamps: true });

module.exports = mongoose.model('Table', tableSchema);

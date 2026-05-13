const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema({
  restaurant:  { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  name:        { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  category:    { type: String, default: 'Main' },
  price:       { type: Number, required: true, min: 0 },
}, { timestamps: true });

module.exports = mongoose.model('MenuItem', menuItemSchema);

const mongoose = require('mongoose');

const restaurantSchema = new mongoose.Schema({
  name:        { type: String, required: true, trim: true },
  address:     { type: String, required: true },
  cuisine:     { type: String, required: true },
  description: { type: String, default: '' },
  image:       { type: String, default: '' },
  admin:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

module.exports = mongoose.model('Restaurant', restaurantSchema);

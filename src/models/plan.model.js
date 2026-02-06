const mongoose = require('mongoose');

const planSchema = new mongoose.Schema({
  name: String,
  description: String,
  price: Number,
  currency: { type: String, default: 'INR' },
  duration: Number, // days
  channelIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Channel' }],
  features: [String],
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Plan', planSchema);
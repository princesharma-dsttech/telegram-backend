const mongoose = require('mongoose');

const channelSchema = new mongoose.Schema({
  name: { type: String, required: true },
  telegramChatId: { type: String, required: true, unique: false },
  description: String,
  stats: {
    totalRevenue: { type: Number, default: 0 },
    subscribers: { type: Number, default: 0 }
  },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Channel', channelSchema);
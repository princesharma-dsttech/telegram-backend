const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  planId: { type: mongoose.Schema.Types.ObjectId, ref: 'Plan', required: true },
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
  paymentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment' },
  channelIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Channel' }],
  startDate: { type: Date, default: Date.now },
  endDate: Date,
  status: { type: String, default: 'active' }
}, { timestamps: true });

module.exports = mongoose.model('Subscription', subscriptionSchema);
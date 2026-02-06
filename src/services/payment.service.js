const razorpay = require('../config/razorpay');
const crypto = require('crypto');
const Order = require('../models/order.model');
const Payment = require('../models/payment.model');
const Plan = require('../models/plan.model');

exports.createOrder = async (userId, planId, ipAddress, userAgent) => {
  const plan = await Plan.findById(planId);
  if (!plan) throw new Error('Plan not found');

  const options = {
    amount: Math.round(plan.price * 100),
    currency: 'INR',
    receipt: `rcpt_${Date.now().toString().slice(-8)}_${userId.toString().slice(-6)}`,
    notes: { userId: userId.toString(), planId: planId.toString() }
  };

  const razorpayOrder = await razorpay.orders.create(options);

  const order = await Order.create({
    userId,
    planId,
    razorpayOrderId: razorpayOrder.id,
    amount: plan.price,
    status: 'pending'
  });

  return { razorpayOrder, dbOrderId: order._id, keyId: process.env.RAZORPAY_KEY_ID };
};


exports.processPaymentVerification = async (razorpayOrderId, razorpayPaymentId, signature) => {
  const order = await Order.findOne({ razorpayOrderId });
  if (!order) throw new Error('Order not found');

  const body = razorpayOrderId + '|' + razorpayPaymentId;
  const expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(body)
    .digest('hex');

  if (expectedSignature !== signature) {
    order.status = 'failed';
    await order.save();
    throw new Error('Invalid Payment Signature');
  }

  const Razorpay = require('razorpay');
  const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
  });

  let paymentMethod = null;
  try {
    const paymentDetails = await razorpay.payments.fetch(razorpayPaymentId);
    paymentMethod = paymentDetails.method; 
  } catch (error) {
    console.error('Error fetching payment details:', error);
  }

  const payment = await Payment.create({
    orderId: order._id,
    razorpayPaymentId,
    razorpaySignature: signature,
    amount: order.amount,
    method: paymentMethod, 
    status: 'success'
  });

  order.status = 'paid';
  order.attempts = order.attempts + 1;
  await order.save();

  return { order, payment };
};
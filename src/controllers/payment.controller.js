const PaymentService = require('../services/payment.service');
const TelegramService = require('../services/telegram.service');
const Subscription = require('../models/subscription.model');
const InviteLink = require('../models/inviteLink.model');
const Plan = require('../models/plan.model');

const catchAsync = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

exports.initiateCheckout = catchAsync(async (req, res) => {
  const { planId } = req.body;
  const userId = req.user;

  const ipAddress = req.ip;
  const userAgent = req.headers['user-agent'];

  const result = await PaymentService.createOrder(userId, planId, ipAddress, userAgent);

  res.json({
    success: true,
    order_id: result.razorpayOrder.id,
    db_order_id: result.dbOrderId,
    amount: result.razorpayOrder.amount,
    key_id: result.keyId
  });
});

exports.verifyPaymentAndActivate = catchAsync(async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

  const { order, payment } = await PaymentService.processPaymentVerification(
    razorpay_order_id, razorpay_payment_id, razorpay_signature
  );

  const plan = await Plan.findById(order.planId).populate('channelIds');

  const endDate = new Date();
  endDate.setDate(endDate.getDate() + plan.duration);

  const subscription = await Subscription.create({
    userId: order.userId,
    planId: plan._id,
    orderId: order._id,
    paymentId: payment._id,
    channelIds: plan.channelIds.map(c => c._id),
    endDate,
    status: 'active'
  });

  const inviteLinks = [];
  for (const channel of plan.channelIds) {
    const link = await TelegramService.generateInviteLink(channel._id, order.userId);

    await InviteLink.create({
      userId: order.userId,
      channelId: channel._id,
      subscriptionId: subscription._id,
      link,
      expiresAt: new Date(Date.now() + 3600000)
    });

    inviteLinks.push({ channelName: channel.name, link });
  }

  res.json({
    success: true,
    message: "Subscription Activated",
    data: { invite_links: inviteLinks }
  });
});
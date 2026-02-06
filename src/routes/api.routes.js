const express = require('express');
const router = express.Router();

const { protect } = require('../middlewares/authMiddleware');
const authController = require('../controllers/auth.controller');
const paymentController = require('../controllers/payment.controller');
const seedController = require('../controllers/seed.controller');

// PUBLIC
router.get('/seed',seedController.seedData);
router.post('/register', authController.register);
router.post('/login', authController.login);

// PROTECTED
router.get('/me', protect, authController.getMe);
router.post('/create-order', protect, paymentController.initiateCheckout);
router.post('/verify-payment', protect, paymentController.verifyPaymentAndActivate);

module.exports = router;
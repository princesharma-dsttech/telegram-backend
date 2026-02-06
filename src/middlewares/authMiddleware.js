// src/middlewares/authMiddleware.js
const User = require('../models/user.model');
const { AppError } = require('./errorMiddleware');

// Inline catchAsync
const catchAsync = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// Protect using x-user-id header (for now)
exports.protect = catchAsync(async (req, res, next) => {
  const userId = req.headers['x-user-id'];
  if (!userId) {
    throw new AppError('Not authorized. Missing x-user-id header.', 401);
  }

  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found.', 401);
  }

  req.user = user._id;
  req.userDoc = user;
  next();
});
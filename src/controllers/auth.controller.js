const User = require('../models/user.model');
const { AppError } = require('../middlewares/errorMiddleware');

const catchAsync = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

exports.register = catchAsync(async (req, res, next) => {
  const { email, password, name, phone } = req.body;
  if (!email || !password) return next(new AppError("Email and Password are required", 400));

  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) return next(new AppError("User already exists", 409));

  const user = await User.create({ email: email.toLowerCase(), password, name, phone });

  res.status(201).json({
    success: true,
    message: "Registered",
    user_id: user._id,
    user: { id: user._id, email: user.email, name: user.name }
  });
});

exports.login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;
  if (!email || !password) return next(new AppError("Email and Password are required", 400));

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    return next(new AppError("Invalid Email or Password", 401));
  }

  user.lastLoginAt = new Date();
  user.loginCount = (user.loginCount || 0) + 1;
  await user.save({ validateBeforeSave: false });

  res.json({
    success: true,
    message: "Login Successful",
    user_id: user._id,
    user: { id: user._id, email: user.email, name: user.name }
  });
});

exports.getMe = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user);
  if (!user) return next(new AppError("User not found", 404));
  res.json({ success: true, user });
});
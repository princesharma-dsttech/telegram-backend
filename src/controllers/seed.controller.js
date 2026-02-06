const Channel = require('../models/channel.model');
const Plan = require('../models/plan.model');

const catchAsync = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

exports.seedData = catchAsync(async (req, res, next) => {
  try {
    const planData = await Plan.find().lean().maxTimeMS(5000);

    if (!planData || planData.length === 0) {
      console.log("No plans found - returning empty array");
      return res.status(200).json({ success: true, plans: [], message: 'No plans found yet' });
    }

    return res.status(200).json({ success: true, plans: planData });
    
  } catch (error) {
    console.error("Error in seedData:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
});
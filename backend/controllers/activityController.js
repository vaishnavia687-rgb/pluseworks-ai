const Activity = require("../models/Activity");

const getActivities = async (req, res, next) => {
  try {
    const activities = await Activity.find({
      user: req.user.id
    })
      .populate("user", "name role")
      .sort({ createdAt: -1 })
      .limit(50);

    res.status(200).json({
      success: true,
      count: activities.length,
      data: activities
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getActivities };
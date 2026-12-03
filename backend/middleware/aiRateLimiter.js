
const { rateLimit, ipKeyGenerator } = require("express-rate-limit");

const aiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes

  limit: 5, // Maximum 5 requests

  standardHeaders: "draft-8",
  legacyHeaders: false,

  // Separate limits for authenticated users
  keyGenerator: (req) => {
    if (req.user?.id) {
      return `user:${req.user.id}`;
    }

    if (req.user?._id) {
      return `user:${req.user._id}`;
    }

    return ipKeyGenerator(req.ip);
  },

  message: {
    success: false,
    message: "Too many AI requests. Please try again after 15 minutes."
  }
});

module.exports = aiRateLimiter;

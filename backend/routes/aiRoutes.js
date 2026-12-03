
const express = require("express");
const router = express.Router();

const {
  summarizeTask,
  chatWithAI
} = require("../controllers/aiController");

const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const aiRateLimiter = require("../middleware/aiRateLimiter");

// AI TASK AUTO-SUMMARIZER
router.post(
  "/summarize",
  protect,
  authorizeRoles("Admin", "Member"),
  aiRateLimiter,
  summarizeTask
);

// AI CHAT ASSISTANT
router.post(
  "/chat",
  protect,
  authorizeRoles("Admin", "Member"),
  aiRateLimiter,
  chatWithAI
);

module.exports = router;


const express = require("express");

const router = express.Router();

const { getActivities } = require("../controllers/activityController");
const { protect } = require("../middleware/authMiddleware");

// Only authenticated users can view activities
router.get("/", protect, getActivities);

module.exports = router;

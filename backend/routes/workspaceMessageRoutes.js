
const express = require("express");
const router = express.Router();

const {
  sendWorkspaceMessage,
  getWorkspaceMessages
} = require("../controllers/workspaceMessageController");

const { protect } = require("../middleware/authMiddleware");

// Send a workspace message
router.post("/:workspaceId", protect, sendWorkspaceMessage);

// Get workspace messages
router.get("/:workspaceId", protect, getWorkspaceMessages);

module.exports = router;

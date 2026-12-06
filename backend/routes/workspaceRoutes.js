const express = require("express");
const router = express.Router();

const {
  createWorkspace,
  getWorkspaces,
  addWorkspaceMember
} = require("../controllers/workspaceController");

const { protect } = require("../middleware/authMiddleware");

// Create workspace
router.post("/", protect, createWorkspace);

// Get user's workspaces
router.get("/", protect, getWorkspaces);

// Add member to workspace
router.post("/:workspaceId/members", protect, addWorkspaceMember);

module.exports = router;
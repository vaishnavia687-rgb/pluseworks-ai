

const express = require("express");
const router = express.Router();

const {
  createChat,
  getChats,
  getChatById,
  saveChatMessage
} = require("../controllers/chatController");

const { protect } = require("../middleware/authMiddleware");

// All chat routes require login
router.use(protect);

// Create a new chat
router.post("/", createChat);

// Get all chats of logged-in user
router.get("/", getChats);

// Get one chat
router.get("/:id", getChatById);

// Save a message
router.post("/:id/messages", saveChatMessage);

module.exports = router;

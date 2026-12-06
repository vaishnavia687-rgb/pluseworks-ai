
const express = require("express");
const router = express.Router();

const {
  createConversation,
  getConversations,
  getMessages,
  sendMessage
} = require("../controllers/privateChatController");

const { protect } = require("../middleware/authMiddleware");

// All routes require authentication
router.use(protect);

// CREATE OR OPEN A PRIVATE CONVERSATION
router.post("/conversation", createConversation);

// GET MY CONVERSATIONS
router.get("/conversations", getConversations);

// GET MESSAGES FROM A CONVERSATION
router.get("/:id/messages", getMessages);

// SEND A PRIVATE MESSAGE
router.post("/:id/messages", sendMessage);

module.exports = router;

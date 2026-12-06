
const mongoose = require("mongoose");
const PrivateMessage = require("../models/PrivateMessage");
const User = require("../models/User");

// CREATE OR OPEN PRIVATE CONVERSATION
const createConversation = async (req, res, next) => {
  try {
    const { recipientId } = req.body;
    const currentUserId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(recipientId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid recipient ID"
      });
    }

    if (recipientId === currentUserId.toString()) {
      return res.status(400).json({
        success: false,
        message: "You cannot chat with yourself"
      });
    }

    const recipient = await User.findById(recipientId);

    if (!recipient) {
      return res.status(404).json({
        success: false,
        message: "Recipient not found"
      });
    }

    const participants = [
      currentUserId,
      new mongoose.Types.ObjectId(recipientId)
    ].sort((a, b) => a.toString().localeCompare(b.toString()));

    let conversation = await PrivateMessage.findOne({
      participants: { $all: participants },
      $expr: { $eq: [{ $size: "$participants" }, 2] }
    });

    if (!conversation) {
      conversation = await PrivateMessage.create({
        participants
      });
    }

    await conversation.populate("participants", "name role");

    res.status(200).json({
      success: true,
      data: conversation
    });
  } catch (error) {
    next(error);
  }
};

// GET MY PRIVATE CONVERSATIONS
const getConversations = async (req, res, next) => {
  try {
    const conversations = await PrivateMessage.find({
      participants: req.user._id
    })
      .populate("participants", "name role")
      .sort({ lastMessageAt: -1 });

    res.status(200).json({
      success: true,
      count: conversations.length,
      data: conversations
    });
  } catch (error) {
    next(error);
  }
};

// GET MESSAGES IN ONE CONVERSATION
const getMessages = async (req, res, next) => {
  try {
    const conversation = await PrivateMessage.findOne({
      _id: req.params.id,
      participants: req.user._id
    }).populate("messages.sender", "name role");

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found"
      });
    }

    res.status(200).json({
      success: true,
      data: conversation.messages
    });
  } catch (error) {
    next(error);
  }
};

// SEND PRIVATE MESSAGE
const sendMessage = async (req, res, next) => {
  try {
    const { content } = req.body;

    if (
      typeof content !== "string" ||
      !content.trim() ||
      content.trim().length > 2000
    ) {
      return res.status(400).json({
        success: false,
        message: "Message must contain 1 to 2000 characters"
      });
    }

    const conversation = await PrivateMessage.findOne({
      _id: req.params.id,
      participants: req.user._id
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found"
      });
    }

    const message = {
      sender: req.user._id,
      content: content.trim()
    };

    conversation.messages.push(message);
    conversation.lastMessage = content.trim();
    conversation.lastMessageAt = new Date();

    await conversation.save();

    const savedMessage =
      conversation.messages[conversation.messages.length - 1];

    await conversation.populate("messages.sender", "name role");

    res.status(201).json({
      success: true,
      data: conversation.messages.id(savedMessage._id)
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createConversation,
  getConversations,
  getMessages,
  sendMessage
};

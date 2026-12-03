
const Chat = require("../models/Chat");

// CREATE NEW CHAT
const createChat = async (req, res) => {
  try {
    const chat = await Chat.create({
      user: req.user._id,
      title: "New Chat",
      messages: []
    });

    res.status(201).json({
      success: true,
      data: chat
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create chat"
    });
  }
};

// GET USER CHATS
const getChats = async (req, res) => {
  try {
    const chats = await Chat.find({
      user: req.user._id
    })
      .select("title createdAt updatedAt")
      .sort({ updatedAt: -1 });

    res.status(200).json({
      success: true,
      data: chats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch chats"
    });
  }
};

// GET CHAT BY ID
const getChatById = async (req, res) => {
  try {
    const chat = await Chat.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Chat not found"
      });
    }

    res.status(200).json({
      success: true,
      data: chat
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch chat"
    });
  }
};

// SAVE CHAT MESSAGE
const saveChatMessage = async (req, res) => {
  try {
    const { role, content } = req.body;

    if (!["user", "assistant"].includes(role) ||
        typeof content !== "string" ||
        !content.trim()) {
      return res.status(400).json({
        success: false,
        message: "Invalid chat message"
      });
    }

    const chat = await Chat.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Chat not found"
      });
    }

    chat.messages.push({
      role,
      content: content.trim()
    });

    if (chat.messages.length === 1 && role === "user") {
      chat.title = content.trim().slice(0, 50);
    }

    await chat.save();

    res.status(200).json({
      success: true,
      data: chat
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to save message"
    });
  }
};

module.exports = {
  createChat,
  getChats,
  getChatById,
  saveChatMessage
};

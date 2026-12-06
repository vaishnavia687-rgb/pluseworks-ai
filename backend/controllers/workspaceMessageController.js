
const Workspace = require("../models/Workspace");
const WorkspaceMessage = require("../models/WorkspaceMessage");

// Check workspace membership
const checkMembership = async (workspaceId, userId) => {
  const workspace = await Workspace.findOne({
    _id: workspaceId,
    "members.user": userId
  });

  return workspace;
};

// Send Workspace Message
const sendWorkspaceMessage = async (req, res, next) => {
  try {
    const { message } = req.body;
    const { workspaceId } = req.params;

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Message cannot be empty"
      });
    }

    const workspace = await checkMembership(
      workspaceId,
      req.user.id
    );

    if (!workspace) {
      return res.status(403).json({
        success: false,
        message: "Workspace not found or access denied"
      });
    }

    // Save message in MongoDB
    const newMessage = await WorkspaceMessage.create({
      workspace: workspaceId,
      sender: req.user.id,
      message: message.trim()
    });

    // Populate sender information
    await newMessage.populate("sender", "name email");

    // Get Socket.IO instance
    const io = req.app.get("io");

    if (io) {
      // Broadcast message to all workspace members
      io.to(`workspace:${workspaceId}`).emit(
        "workspace:message",
        newMessage
      );

      // Send notifications to other workspace members
      for (const member of workspace.members) {
        const memberId = member.user.toString();

        // Do not notify the sender
        if (memberId !== req.user.id) {
          io.to(`user:${memberId}`).emit(
            "notification:new",
            {
              type: "WORKSPACE_MESSAGE",
              workspaceId,
              messageId: newMessage._id,
              sender: newMessage.sender,
              message: newMessage.message,
              createdAt: newMessage.createdAt
            }
          );
        }
      }
    }

    res.status(201).json({
      success: true,
      message: "Message sent successfully",
      data: newMessage
    });

  } catch (error) {
    next(error);
  }
};

// Get Workspace Messages
const getWorkspaceMessages = async (req, res, next) => {
  try {
    const { workspaceId } = req.params;

    const workspace = await checkMembership(
      workspaceId,
      req.user.id
    );

    if (!workspace) {
      return res.status(403).json({
        success: false,
        message: "Workspace not found or access denied"
      });
    }

    const messages = await WorkspaceMessage.find({
      workspace: workspaceId
    })
      .populate("sender", "name email")
      .sort({ createdAt: 1 })
      .limit(100);

    res.status(200).json({
      success: true,
      count: messages.length,
      data: messages
    });

  } catch (error) {
    next(error);
  }
};

module.exports = {
  sendWorkspaceMessage,
  getWorkspaceMessages
};

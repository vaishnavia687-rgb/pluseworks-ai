
const Workspace = require("../models/Workspace");
const User = require("../models/User");

// Create Workspace
const createWorkspace = async (req, res, next) => {
  try {
    const { name } = req.body;

    if (!name || typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Workspace name is required"
      });
    }

    const workspace = await Workspace.create({
      name: name.trim(),
      owner: req.user.id,
      members: [
        {
          user: req.user.id,
          role: "Admin"
        }
      ]
    });

    res.status(201).json({
      success: true,
      message: "Workspace created successfully",
      data: workspace
    });
  } catch (error) {
    next(error);
  }
};

// Get user's Workspaces
const getWorkspaces = async (req, res, next) => {
  try {
    const workspaces = await Workspace.find({
      "members.user": req.user.id
    }).populate("owner members.user", "name email");

    res.status(200).json({
      success: true,
      count: workspaces.length,
      data: workspaces
    });
  } catch (error) {
    next(error);
  }
};

// Add Member to Workspace
const addWorkspaceMember = async (req, res, next) => {
  try {
    const { userId } = req.body;
    const { workspaceId } = req.params;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "User ID is required"
      });
    }

    const workspace = await Workspace.findById(workspaceId);

    if (!workspace) {
      return res.status(404).json({
        success: false,
        message: "Workspace not found"
      });
    }

    if (workspace.owner.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Only workspace owner can add members"
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    const alreadyMember = workspace.members.some(
      (member) => member.user.toString() === userId
    );

    if (alreadyMember) {
      return res.status(400).json({
        success: false,
        message: "User is already a workspace member"
      });
    }

    workspace.members.push({
      user: userId,
      role: "Member"
    });

    await workspace.save();

    res.status(200).json({
      success: true,
      message: "Member added successfully",
      data: workspace
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createWorkspace,
  getWorkspaces,
  addWorkspaceMember
};

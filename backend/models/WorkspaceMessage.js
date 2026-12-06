
const mongoose = require("mongoose");

const workspaceMessageSchema = new mongoose.Schema(
  {
    workspace: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Workspace",
      required: true
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000
    }
  },
  { timestamps: true }
);

workspaceMessageSchema.index({
  workspace: 1,
  createdAt: -1
});

module.exports = mongoose.model(
  "WorkspaceMessage",
  workspaceMessageSchema
);

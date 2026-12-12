const mongoose = require("mongoose");
const Task = require("../models/Task");
const { askAboutDocument } = require("../services/documentQnAService");

const askAboutTaskAttachment = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.taskId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID"
      });
    }

    const question =
      typeof req.body.question === "string" ? req.body.question.trim() : "";

    if (!question || question.length > 2000) {
      return res.status(400).json({
        success: false,
        message: "Enter a question of no more than 2,000 characters"
      });
    }

    const task = await Task.findOne({
      _id: req.params.taskId,
      createdBy: req.user.id
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found"
      });
    }

    if (!task.attachmentDocumentId) {
      return res.status(409).json({
        success: false,
        message: "Upload a text document to this task before asking questions"
      });
    }

    const data = await askAboutDocument({
      task,
      userId: req.user.id,
      question
    });

    return res.status(200).json({
      success: true,
      message: "Answer generated successfully",
      data
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = { askAboutTaskAttachment };


const mongoose = require("mongoose");
const Task = require("../models/Task");
const Activity = require("../models/Activity");
const DocumentChunk = require("../models/DocumentChunk");
const uploadToCloudinary = require("../utils/uploadToCloudinary");
const { randomUUID } = require("crypto");
const {
  prepareDocumentChunks
} = require("../services/documentQnAService");

// Validate MongoDB ObjectId before using it in queries
const isValidTaskId = (id) => mongoose.isValidObjectId(id);

// Helper: Save activity and send live notification
const createActivity = async (req, action, task, message) => {
  const activity = await Activity.create({
    user: req.user.id,
    action,
    entityType: "Task",
    entityId: task._id,
    message
  });

  const populatedActivity = await activity.populate("user", "name role");
  const io = req.app.get("io");

  if (io) {
    io.to(`user:${req.user.id}`).emit("activity:new", populatedActivity);
  }

  return populatedActivity;
};

// CREATE TASK
const createTask = async (req, res, next) => {
  try {
    const { title, description, priority, status, dueDate } = req.body;

    const task = await Task.create({
      title,
      description,
      priority,
      status,
      dueDate,
      createdBy: req.user.id
    });

    await createActivity(req, "TASK_CREATED", task, `Created task: ${task.title}`);

    res.status(201).json({
      success: true,
      message: "Task created successfully",
      data: task
    });
  } catch (error) {
    next(error);
  }
};

// GET ONLY LOGGED-IN USER'S TASKS
const getTasks = async (req, res, next) => {
  try {
    const tasks = await Task.find({
      createdBy: req.user.id
    });

    res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks
    });
  } catch (error) {
    next(error);
  }
};

// GET TASK BY ID (OWNER ONLY)
const getTaskById = async (req, res, next) => {
  try {
    if (!isValidTaskId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID"
      });
    }

    const task = await Task.findOne({
      _id: req.params.id,
      createdBy: req.user.id
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found"
      });
    }

    res.status(200).json({ success: true, data: task });
  } catch (error) {
    next(error);
  }
};

// UPLOAD TASK ATTACHMENT (OWNER ONLY)
const uploadTaskAttachment = async (req, res, next) => {
  try {
    if (!isValidTaskId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID"
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select an attachment to upload"
      });
    }

    const task = await Task.findOne({
      _id: req.params.id,
      createdBy: req.user.id
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found"
      });
    }

    const isDocument = !req.file.mimetype.startsWith("image/");
    const documentId = isDocument ? randomUUID() : "";
    let indexedChunks = false;
    let taskSaved = false;

    try {
      const preparedChunks = isDocument
        ? await prepareDocumentChunks({
            file: req.file,
            userId: req.user.id,
            taskId: task._id,
            documentId
          })
        : [];
      const attachmentUrl = await uploadToCloudinary(
        req.file.buffer,
        isDocument ? "raw" : "image"
      );

      if (isDocument) {
        indexedChunks = true;
        await DocumentChunk.insertMany(preparedChunks);
      }

      task.attachmentUrl = attachmentUrl;
      task.attachmentName = req.file.originalname;
      task.attachmentMimeType = req.file.mimetype;
      task.attachmentDocumentId = documentId;
      await task.save();
      taskSaved = true;

      await DocumentChunk.deleteMany({
        taskId: task._id,
        documentId: { $ne: documentId }
      });
    } catch (error) {
      if (indexedChunks && !taskSaved) {
        await DocumentChunk.deleteMany({ taskId: task._id, documentId });
      }

      throw error;
    }

    res.status(200).json({
      success: true,
      message: "Attachment uploaded successfully",
      data: task
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE TASK (OWNER ONLY)
const updateTask = async (req, res, next) => {
  try {
    if (!isValidTaskId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID"
      });
    }

    const allowedFields = [
      "title",
      "description",
      "priority",
      "status",
      "dueDate"
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      const value = req.body[field];

      if (value !== undefined) {
        if (typeof value !== "string" && field !== "dueDate") {
          return;
        }

        if (typeof value === "object" && value !== null) {
          return;
        }

        updates[field] = value;
      }
    });

    const task = await Task.findOneAndUpdate(
      {
        _id: req.params.id,
        createdBy: req.user.id
      },
      { $set: updates },
      { returnDocument: "after", runValidators: true }
    );

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found"
      });
    }

    await createActivity(req, "TASK_UPDATED", task, `Updated task: ${task.title}`);

    res.status(200).json({
      success: true,
      message: "Task updated successfully",
      data: task
    });
  } catch (error) {
    next(error);
  }
};

// DELETE TASK (OWNER ONLY)
const deleteTask = async (req, res, next) => {
  try {
    if (!isValidTaskId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID"
      });
    }

    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      createdBy: req.user.id
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found"
      });
    }

    await DocumentChunk.deleteMany({
      taskId: task._id,
      userId: req.user.id
    });

    await createActivity(req, "TASK_DELETED", task, `Deleted task: ${task.title}`);

    res.status(200).json({
      success: true,
      message: "Task deleted successfully"
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  uploadTaskAttachment
};

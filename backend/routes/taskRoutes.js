
const express = require("express");
const router = express.Router();

const {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  uploadTaskAttachment
} = require("../controllers/taskController");

const validateRequest = require("../middleware/validateRequest");

const {
  validateCreateTask,
  validateUpdateTask,
  validateMongoId
} = require("../middleware/validators");

const upload = require("../middleware/uploadMiddleware");

// CREATE TASK
router.post("/", validateCreateTask, validateRequest, createTask);

// GET ALL TASKS
router.get("/", getTasks);

// GET TASK BY ID
router.get("/:id", validateMongoId, validateRequest, getTaskById);

// UPLOAD TASK ATTACHMENT
router.post(
  "/:id/attachment",
  validateMongoId,
  validateRequest,
  upload.single("attachment"),
  uploadTaskAttachment
);

// UPDATE TASK
router.put(
  "/:id",
  validateMongoId,
  validateUpdateTask,
  validateRequest,
  updateTask
);

// DELETE TASK
router.delete("/:id", validateMongoId, validateRequest, deleteTask);

module.exports = router;

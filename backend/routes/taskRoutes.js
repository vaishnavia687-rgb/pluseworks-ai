
const express = require("express");
const router = express.Router();

const {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask
} = require("../controllers/taskController");

const validateRequest = require("../middleware/validateRequest");

const {
  validateCreateTask,
  validateUpdateTask,
  validateMongoId
} = require("../middleware/validators");

// CREATE TASK
router.post("/", validateCreateTask, validateRequest, createTask);

// GET ALL TASKS
router.get("/", getTasks);

// GET TASK BY ID
router.get("/:id", validateMongoId, validateRequest, getTaskById);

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

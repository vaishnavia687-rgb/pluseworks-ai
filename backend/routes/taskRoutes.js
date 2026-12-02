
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

const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

// CREATE TASK - ADMIN AND MEMBER
router.post(
  "/",
  protect,
  authorizeRoles("Admin", "Member"),
  validateCreateTask,
  validateRequest,
  createTask
);

// GET ONLY OWN TASKS
router.get(
  "/",
  protect,
  authorizeRoles("Admin", "Member"),
  getTasks
);

// GET OWN TASK BY ID
router.get(
  "/:id",
  protect,
  authorizeRoles("Admin", "Member"),
  validateMongoId,
  validateRequest,
  getTaskById
);

// UPLOAD ATTACHMENT TO OWN TASK
router.post(
  "/:id/attachment",
  protect,
  authorizeRoles("Admin", "Member"),
  validateMongoId,
  validateRequest,
  upload.single("attachment"),
  uploadTaskAttachment
);

// UPDATE OWN TASK
router.put(
  "/:id",
  protect,
  authorizeRoles("Admin", "Member"),
  validateMongoId,
  validateUpdateTask,
  validateRequest,
  updateTask
);

// DELETE OWN TASK - ADMIN AND MEMBER
router.delete(
  "/:id",
  protect,
  authorizeRoles("Admin", "Member"),
  validateMongoId,
  validateRequest,
  deleteTask
);

module.exports = router;


const express = require("express");
const router = express.Router();

const {
  createUser,
  getUsers,
  getUserById,
  updateUser,
  deleteUser
} = require("../controllers/userController");

const validateRequest = require("../middleware/validateRequest");

const {
  validateCreateUser,
  validateUpdateUser,
  validateMongoId
} = require("../middleware/validators");

// CREATE USER
router.post("/", validateCreateUser, validateRequest, createUser);

// GET ALL USERS
router.get("/", getUsers);

// GET USER BY ID
router.get("/:id", validateMongoId, validateRequest, getUserById);

// UPDATE USER
router.put(
  "/:id",
  validateMongoId,
  validateUpdateUser,
  validateRequest,
  updateUser
);

// DELETE USER
router.delete("/:id", validateMongoId, validateRequest, deleteUser);

module.exports = router;

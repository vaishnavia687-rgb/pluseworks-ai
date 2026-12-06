
const express = require("express");
const router = express.Router();

const {
  createUser,
  getUsers,
  getContacts,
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

const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

// CREATE USER - ADMIN ONLY
router.post(
  "/",
  protect,
  authorizeRoles("Admin"),
  validateCreateUser,
  validateRequest,
  createUser
);

// GET ALL USERS - ADMIN ONLY
router.get(
  "/",
  protect,
  authorizeRoles("Admin"),
  getUsers
);

// GET CONTACTS - ALL AUTHENTICATED USERS
router.get(
  "/contacts",
  protect,
  getContacts
);

// GET USER BY ID - ADMIN ONLY
router.get(
  "/:id",
  protect,
  authorizeRoles("Admin"),
  validateMongoId,
  validateRequest,
  getUserById
);

// UPDATE USER - ADMIN ONLY
router.put(
  "/:id",
  protect,
  authorizeRoles("Admin"),
  validateMongoId,
  validateUpdateUser,
  validateRequest,
  updateUser
);

// DELETE USER - ADMIN ONLY
router.delete(
  "/:id",
  protect,
  authorizeRoles("Admin"),
  validateMongoId,
  validateRequest,
  deleteUser
);

module.exports = router;

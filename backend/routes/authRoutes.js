
const express = require("express");
const router = express.Router();

const {
  createUser,
  loginUser,
  logoutUser,
  getMe
} = require("../controllers/userController");

const { protect } = require("../middleware/authMiddleware");

// REGISTER
router.post("/register", createUser);

// LOGIN
router.post("/login", loginUser);

// LOGOUT
router.post("/logout", protect, logoutUser);

// GET CURRENT USER
router.get("/me", protect, getMe);

module.exports = router;

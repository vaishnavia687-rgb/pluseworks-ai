
const { body, param } = require("express-validator");

const validateCreateTask = [
  body("title").trim().isLength({ min: 3, max: 100 })
    .withMessage("Title must contain 3 to 100 characters"),
  body("description").optional().isString().isLength({ max: 500 })
    .withMessage("Invalid description"),
  body("priority").optional().isIn(["Low", "Medium", "High"])
    .withMessage("Invalid priority"),
  body("status").optional().isIn(["Pending", "In Progress", "Completed"])
    .withMessage("Invalid status"),
  body("dueDate").isISO8601()
    .withMessage("A valid due date is required")
];

const validateUpdateTask = [
  body("title").optional().trim().isLength({ min: 3, max: 100 })
    .withMessage("Invalid title"),
  body("description").optional().isString().isLength({ max: 500 })
    .withMessage("Invalid description"),
  body("priority").optional().isIn(["Low", "Medium", "High"])
    .withMessage("Invalid priority"),
  body("status").optional().isIn(["Pending", "In Progress", "Completed"])
    .withMessage("Invalid status"),
  body("dueDate").optional().isISO8601()
    .withMessage("Invalid due date")
];

const validateCreateUser = [
  body("name").trim().isLength({ min: 3, max: 50 })
    .withMessage("Invalid name"),
  body("email").trim().isEmail()
    .withMessage("Enter a valid email"),
  body("password").isLength({ min: 8 })
    .withMessage("Password must contain at least 8 characters")
];

const validateUpdateUser = [
  body("name").optional().trim().isLength({ min: 3, max: 50 })
    .withMessage("Invalid name"),
  body("email").optional().trim().isEmail()
    .withMessage("Enter a valid email"),
  body("password").optional().isLength({ min: 8 })
    .withMessage("Password must contain at least 8 characters")
];

const validateMongoId = [
  param("id").isMongoId().withMessage("Invalid MongoDB ID")
];

module.exports = {
  validateCreateTask,
  validateUpdateTask,
  validateCreateUser,
  validateUpdateUser,
  validateMongoId
};

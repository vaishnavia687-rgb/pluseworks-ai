
const multer = require("multer");
const { MAX_ATTACHMENT_SIZE } = require("../config/upload");

const errorMiddleware = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal Server Error";

  // Invalid MongoDB ID
  if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid ID";
  }

  // Duplicate email or other unique field
  if (err.code === 11000) {
    statusCode = 409;
    message = "Duplicate value. This record already exists.";
  }

  // Mongoose validation error
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((item) => item.message)
      .join(", ");
  }

  // Multer file upload errors
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      statusCode = 413;
      message = `Attachment size must not exceed ${
        MAX_ATTACHMENT_SIZE / (1024 * 1024)
      } MB`;
    } else {
      statusCode = 400;
      message = err.message;
    }
  }

  console.error(err.message);

  res.status(statusCode).json({
    success: false,
    message
  });
};

module.exports = errorMiddleware;

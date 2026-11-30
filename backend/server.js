
require("dotenv").config();

const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const userRoutes = require("./routes/userRoutes");

const connectDB = require("./config/db");
const errorMiddleware = require("./middleware/errorMiddleware");
const taskRoutes = require("./routes/taskRoutes");
const mongoSanitize = require("express-mongo-sanitize");
const app = express();

// Security headers
app.use(helmet());

// CORS restriction
app.use(cors({
  origin: "http://localhost:5173",
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  credentials: true
}));

// Parse JSON requests FIRST
app.use(express.json({ limit: "10kb" }));
// NoSQL injection sanitization
app.use((req, res, next) => {
  if (req.body && typeof req.body === "object") {
    mongoSanitize.sanitize(req.body);
  }
  next();
});
// Connect MongoDB
connectDB();

// Register routes AFTER JSON parser
app.use("/api/tasks", taskRoutes);
app.use("/api/users", userRoutes);

// Test route
app.get("/api", (req, res) => {
  res.status(200).json({
    message: "PulseWorks API is running securely!"
  });
});

// Global error middleware (only once, at the end)
app.use(errorMiddleware);

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

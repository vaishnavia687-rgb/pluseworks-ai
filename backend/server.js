
require("dotenv").config();

const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const mongoSanitize = require("express-mongo-sanitize");
const cookieParser = require("cookie-parser");
const userRoutes = require("./routes/userRoutes");
const taskRoutes = require("./routes/taskRoutes");
const connectDB = require("./config/db");
const errorMiddleware = require("./middleware/errorMiddleware");
const authRoutes = require("./routes/authRoutes");
const app = express();

// Security headers
app.use(helmet());

// CORS restriction
app.use(cors({
  origin: ["http://localhost:5173", "http://localhost:5174"],
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  credentials: true
}));

// Parse JSON requests
app.use(express.json({ limit: "10kb" }));

app.use(cookieParser());

// NoSQL injection sanitization
app.use((req, res, next) => {
  if (req.body && typeof req.body === "object") {
    mongoSanitize.sanitize(req.body);
  }
  next();
});

// Connect MongoDB
connectDB();
app.use("/api/auth", authRoutes);

// Register routes
app.use("/api/tasks", taskRoutes);
app.use("/api/users", userRoutes);

// Test route
app.get("/api", (req, res) => {
  res.status(200).json({
    message: "PulseWorks API is running securely!"
  });
});

// Global error middleware
app.use(errorMiddleware);

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});


require("dotenv").config();

const express = require("express");
const http = require("http");
const helmet = require("helmet");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const mongoSanitize = require("express-mongo-sanitize");
const cookieParser = require("cookie-parser");
const { Server } = require("socket.io");

const User = require("./models/User");
const Workspace = require("./models/Workspace");

const userRoutes = require("./routes/userRoutes");
const taskRoutes = require("./routes/taskRoutes");
const authRoutes = require("./routes/authRoutes");
const aiRoutes = require("./routes/aiRoutes");
const chatRoutes = require("./routes/chatRoutes");
const activityRoutes = require("./routes/activityRoutes");
const privateChatRoutes = require("./routes/privateChatRoutes");
const workspaceRoutes = require("./routes/workspaceRoutes");
const workspaceMessageRoutes = require("./routes/workspaceMessageRoutes");

const connectDB = require("./config/db");
const errorMiddleware = require("./middleware/errorMiddleware");

const app = express();
const httpServer = http.createServer(app);

// Socket.io configuration
const io = new Server(httpServer, {
  cors: {
    origin: ["http://localhost:5173", "http://localhost:5174"],
    methods: ["GET", "POST"],
    credentials: true
  }
});

// Make Socket.io available to controllers
app.set("io", io);

// Security headers
app.use(helmet());

// Express CORS
app.use(
  cors({
    origin: ["http://localhost:5173", "http://localhost:5174"],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    credentials: true
  })
);

// Parse JSON
app.use(express.json({ limit: "10kb" }));

// Parse cookies
app.use(cookieParser());

// NoSQL injection sanitization
app.use((req, res, next) => {
  if (req.body && typeof req.body === "object") {
    mongoSanitize.sanitize(req.body);
  }

  next();
});

// Register API routes
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/users", userRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/chats", chatRoutes);
app.use("/api/activities", activityRoutes);
app.use("/api/private-chat", privateChatRoutes);
app.use("/api/workspaces", workspaceRoutes);
app.use("/api/workspace-messages", workspaceMessageRoutes);

// Test route
app.get("/api", (req, res) => {
  res.status(200).json({
    success: true,
    message: "PulseWorks API is running securely!"
  });
});

// Authenticate Socket.io connections
io.use(async (socket, next) => {
  try {
    const cookieHeader = socket.handshake.headers.cookie || "";

    const tokenCookie = cookieHeader
      .split(";")
      .map((item) => item.trim())
      .find((item) => item.startsWith("token="));

    if (!tokenCookie) {
      return next(new Error("Authentication required"));
    }

    const token = decodeURIComponent(
      tokenCookie.substring("token=".length)
    );

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.userId).select("-password");

    if (!user) {
      return next(new Error("User not found"));
    }

    socket.user = user;

    next();
  } catch (error) {
    next(new Error("Invalid or expired authentication"));
  }
});

// Socket connection
io.on("connection", (socket) => {
  console.log(`Authenticated user connected: ${socket.user._id}`);

  // Private room for authenticated user
  socket.join(`user:${socket.user._id}`);

  // Join workspace room securely
  socket.on("workspace:join", async (workspaceId, callback) => {
    try {
      if (
        typeof workspaceId !== "string" ||
        !/^[0-9a-fA-F]{24}$/.test(workspaceId)
      ) {
        return callback?.({
          success: false,
          message: "Invalid workspace ID"
        });
      }

      const workspace = await Workspace.findOne({
        _id: workspaceId,
        "members.user": socket.user._id
      }).select("_id");

      if (!workspace) {
        return callback?.({
          success: false,
          message: "Workspace not found or access denied"
        });
      }

      socket.join(`workspace:${workspaceId}`);

      console.log(
        `User ${socket.user._id} joined workspace ${workspaceId}`
      );

      callback?.({
        success: true,
        message: "Joined workspace successfully"
      });
    } catch (error) {
      console.error("Workspace join error:", error.message);

      callback?.({
        success: false,
        message: "Unable to join workspace"
      });
    }
  });

  // Leave workspace room
  socket.on("workspace:leave", (workspaceId) => {
    if (
      typeof workspaceId === "string" &&
      /^[0-9a-fA-F]{24}$/.test(workspaceId)
    ) {
      socket.leave(`workspace:${workspaceId}`);
    }
  });

  socket.on("disconnect", () => {
    console.log(`User disconnected: ${socket.user._id}`);
  });
});

// Global error middleware
app.use(errorMiddleware);

// Connect database and start server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    httpServer.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log("Socket.io server is ready!");
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

// Export application for Jest and Supertest
module.exports = {
  app,
  httpServer,
  io,
  startServer
};

// Start server only when this file is executed directly
if (require.main === module) {
  startServer();
}

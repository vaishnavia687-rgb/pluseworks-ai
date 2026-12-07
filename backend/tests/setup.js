const mongoose = require("mongoose");
const os = require("os");
const { MongoMemoryServer } = require("mongodb-memory-server");

let mongoServer;

beforeAll(async () => {
  try {
    console.log("Starting Jest MongoDB...");

    mongoServer = await MongoMemoryServer.create();

    await mongoose.connect(mongoServer.getUri(), {
      runtimeAdapters: {
        os
      }
    });

    console.log("Jest MongoDB connected successfully");
  } catch (error) {
    console.error("Jest MongoDB startup failed:", error);
    throw error;
  }
}, 60000);
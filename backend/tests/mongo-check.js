
const { app } = require("../server");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

async function checkMongo() {
  let mongoServer;

  try {
    console.log("PulseWorks server imported successfully");
    console.log("Starting temporary MongoDB...");

    mongoServer = await MongoMemoryServer.create();

    await mongoose.connect(mongoServer.getUri());

    console.log("MongoDB connected successfully with PulseWorks server!");
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }

    if (mongoServer) {
      await mongoServer.stop();
    }
  }
}

checkMongo().catch((error) => {
  console.error("Mongo check failed:", error);
  process.exitCode = 1;
});

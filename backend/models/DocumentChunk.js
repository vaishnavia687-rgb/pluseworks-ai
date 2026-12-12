const mongoose = require("mongoose");

const documentChunkSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    taskId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Task",
      required: true
    },
    documentId: {
      type: String,
      required: true
    },
    filename: {
      type: String,
      required: true
    },
    chunkIndex: {
      type: Number,
      required: true
    },
    text: {
      type: String,
      required: true
    },
    embedding: {
      type: [Number],
      required: true,
      select: false
    }
  },
  { timestamps: true }
);

documentChunkSchema.index({
  userId: 1,
  taskId: 1,
  documentId: 1,
  chunkIndex: 1
});

module.exports = mongoose.model("DocumentChunk", documentChunkSchema);


const mongoose = require("mongoose");

// Individual message structure
const messageSchema = new mongoose.Schema({
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  content: {
    type: String,
    required: true,
    trim: true,
    maxlength: 2000
  },

  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Private conversation structure
const privateMessageSchema = new mongoose.Schema(
  {
    // Exactly two users in each private conversation
    participants: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User"
        }
      ],
      required: true,
      validate: {
        validator: function (users) {
          return (
            users.length === 2 &&
            users[0].toString() !== users[1].toString()
          );
        },
        message: "A private conversation must have exactly two different users"
      }
    },

    // All messages exchanged between these users
    messages: [messageSchema],

    // Latest message preview
    lastMessage: {
      type: String,
      default: ""
    },

    lastMessageAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

// Helps find conversations involving a user
privateMessageSchema.index({ participants: 1, lastMessageAt: -1 });

module.exports = mongoose.model(
  "PrivateMessage",
  privateMessageSchema
);

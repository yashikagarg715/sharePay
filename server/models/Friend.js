// models/Friend.js
const mongoose = require("mongoose");

const friendSchema = new mongoose.Schema(
  {
    requester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "declined"],
      default: "pending"
    }
  },
  { timestamps: true }
);

// Prevent duplicate friend requests
friendSchema.index({ requester: 1, recipient: 1 }, { unique: true });

// Prevent self-friending
friendSchema.pre("save", function(next) {
  if (this.requester.equals(this.recipient)) {
    next(new Error("Cannot add yourself as a friend"));
  } else {
    next();
  }
});

module.exports = mongoose.model("Friend", friendSchema);
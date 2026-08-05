const mongoose = require("mongoose");

const notificationSchema =
  new mongoose.Schema(
    {
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true,
      },

      title: {
        type: String,
        required: true,
        trim: true,
      },

      message: {
        type: String,
        required: true,
        trim: true,
      },

      type: {
        type: String,
        enum: [
          "appointment",
          "blood_request",
          "ai_report",
          "security",
          "donor",
          "general",
        ],
        default: "general",
      },

      relatedId: {
        type: mongoose.Schema.Types.ObjectId,
        default: null,
      },

      link: {
        type: String,
        default: "",
        trim: true,
      },

      isRead: {
        type: Boolean,
        default: false,
      },
    },
    {
      timestamps: true,
    }
  );

module.exports = mongoose.model(
  "Notification",
  notificationSchema
);
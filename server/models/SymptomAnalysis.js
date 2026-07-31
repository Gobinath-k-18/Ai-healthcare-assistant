const mongoose = require("mongoose");

const symptomAnalysisSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    symptoms: {
      type: String,
      required: true,
      trim: true,
    },

    age: {
      type: Number,
      required: true,
      min: 1,
      max: 120,
    },

    gender: {
      type: String,
      required: true,
      enum: ["male", "female", "other"],
    },

    duration: {
      type: String,
      required: true,
      trim: true,
    },

    severity: {
      type: String,
      required: true,
      enum: ["mild", "moderate", "severe"],
    },

    additionalInformation: {
      type: String,
      default: "",
      trim: true,
    },

    department: {
      type: String,
      required: true,
      trim: true,
    },

    urgency: {
      type: String,
      required: true,
      enum: ["Low", "Medium", "High"],
    },

    possibleConditions: [
      {
        type: String,
        trim: true,
      },
    ],

    recommendations: [
      {
        type: String,
        trim: true,
      },
    ],

    warningSigns: [
      {
        type: String,
        trim: true,
      },
    ],

    summary: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "SymptomAnalysis",
  symptomAnalysisSchema
);
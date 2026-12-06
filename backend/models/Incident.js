const mongoose = require("mongoose");

const incidentSchema = new mongoose.Schema({

    applicationId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Application",
        required: true
    },

    applicationName: String,

    containerName: String,

    reason: String,

    status: {
        type: String,
        enum: ["open", "recovering", "resolved", "escalated"],
        default: "open"
    },

    detectedAt: {
        type: Date,
        default: Date.now
    },

    firstFailureAt: Date,

    recoveryStartedAt: Date,

    lastAttemptAt: Date,

    recoveredAt: Date,

    escalatedAt: Date,

    recoveryAttempts: {
        type: Number,
        default: 0
    },

    detectionTimeMs: Number,

    recoveryTimeMs: Number,

    downtimeMs: Number,

    lastError: String,

    resolution: String

}, { timestamps: true });

incidentSchema.index({
    applicationId: 1,
    status: 1
});

module.exports = mongoose.model("Incident", incidentSchema);
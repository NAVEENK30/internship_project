const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },
        url: {
            type: String,
            required: true,
            unique: true
        },
        containerName: {
            type: String,
            required: true
        },
        status: {
            type: String,
            enum: ["healthy", "unhealthy", "recovering", "unknown"],
            default: "unknown"
        },
        failureCount: {
            type: Number,
            default: 0
        },
        lastChecked: {
            type: Date,
            default: null
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model(
    "Application",
    applicationSchema
);
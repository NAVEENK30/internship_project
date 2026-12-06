require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const mongoose = require("mongoose");

const connectDB = require("./config/db");
const applicationRoutes = require("./routes/applicationRoutes");

const app = express();

app.use(helmet());
app.use(cors({
    origin: "http://localhost:5173"
}));
app.use(express.json());

app.get("/", (req, res) => {
    res.json({
        message: "AutoHeal Backend Running"
    });
});

app.get("/health", (req, res) => {
    const healthy = mongoose.connection.readyState === 1;

    res.status(healthy ? 200 : 503).json({
        status: healthy ? "healthy" : "unhealthy",
        service: "AutoHeal",
        database: healthy ? "connected" : "disconnected",
        timestamp: new Date().toISOString()
    });
});

app.use("/api/applications", applicationRoutes);

const PORT = process.env.PORT || 5000;

async function startServer() {
    try {
        await connectDB();

        const server = app.listen(PORT, "127.0.0.1", () => {
            console.log(`AutoHeal running on port ${PORT}`);
        });

        server.on("error", (error) => {
            console.error("Server error:", error.message);
            process.exit(1);
        });

    } catch (error) {
        console.error("Startup failed:", error.message);
        process.exit(1);
    }
}

startServer();
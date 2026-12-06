const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

require("dotenv").config();

const app = express();

app.use(helmet());
app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

app.get("/", (req, res) => {
    res.json({ message: "AutoHeal Backend Running" });
});

app.get("/health", (req, res) => {
    res.status(200).json({
        status: "healthy",
        service: "AutoHeal",
        timestamp: new Date().toISOString()
    });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`AutoHeal running on port ${PORT}`);
});
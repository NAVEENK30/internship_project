const express = require("express");
const app = express(); app.use(require("./faultSimulator"));

app.get("/", (req, res) => {
    res.send(`
    <!DOCTYPE html>
    <html>
    <head>
        <title>Campus Service Portal</title>
        <style>
            body {
                font-family: Arial, sans-serif;
                background: #0f172a;
                color: white;
                text-align: center;
                padding: 60px;
            }

            .card {
                background: #1e293b;
                padding: 40px;
                border-radius: 15px;
                max-width: 600px;
                margin: auto;
            }

            .status {
                color: #22c55e;
            }
        </style>
    </head>
    <body>
        <div class="card">
            <h1>Campus Service Portal</h1>
            <h2 class="status">Application Running</h2>
            <p>Student and Campus Services</p>
            <p>Monitored by AutoHeal</p>
        </div>
    </body>
    </html>
    `);
});

app.get("/health", (req, res) => {
    res.status(200).json({
        status: "healthy",
        service: "Campus Portal",
        uptime: process.uptime(),
        timestamp: new Date().toISOString()
    });
});

const PORT = process.env.PORT || 4000;

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Campus Portal running on port ${PORT}`);
});
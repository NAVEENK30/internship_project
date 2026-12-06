const express = require("express");
const Incident = require("../models/Incident");

const router = express.Router();

router.get("/", async (req, res) => {

    try {

        const incidents = await Incident.find()
            .sort({ createdAt: -1 })
            .limit(100);

        res.json(incidents);

    } catch {
        res.status(500).json({
            error: "Unable to retrieve incidents"
        });
    }
});

router.get("/alerts", async (req, res) => {

    try {

        const alerts = await Incident.find({
            status: "escalated"
        }).sort({ createdAt: -1 }).limit(100);

        res.json(alerts);

    } catch {
        res.status(500).json({
            error: "Unable to retrieve alerts"
        });
    }
});

router.get("/stats", async (req, res) => {

    try {

        const total = await Incident.countDocuments();

        const resolved = await Incident.countDocuments({
            status: "resolved"
        });

        const escalated = await Incident.countDocuments({
            status: "escalated"
        });

        const automatic = await Incident.countDocuments({
            resolution: "Automatic Docker recovery"
        });

        res.json({
            total,
            resolved,
            escalated,
            automatic,
            resolutionRate: total
                ? Number((resolved / total * 100).toFixed(2))
                : 0
        });

    } catch {
        res.status(500).json({
            error: "Unable to retrieve statistics"
        });
    }
});

module.exports = router;
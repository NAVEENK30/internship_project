const express = require("express");
const Application = require("../models/Application");

const router = express.Router();

router.post("/", async (req, res) => {
    try {
        const { name, url, containerName } = req.body;

        if (
            typeof name !== "string" ||
            !name.trim() ||
            url !== "http://sample-application:4000/health" ||
            containerName !== "autoheal-sample"
        ) {
            return res.status(400).json({
                message: "Register the authorized sample application only"
            });
        }

        const application = await Application.create({
            name,
            url,
            containerName
        });

        res.status(201).json(application);

    } catch (error) {
        res.status(error.code === 11000 ? 409 : 500).json({
            message: error.code === 11000
                ? "Application already registered"
                : "Unable to register application"
        });
    }
});

router.get("/", async (req, res) => {
    try {
        const applications = await Application.find()
            .sort({ createdAt: -1 });

        res.json(applications);

    } catch (error) {
        res.status(500).json({
            message: "Unable to retrieve applications"
        });
    }
});

module.exports = router;

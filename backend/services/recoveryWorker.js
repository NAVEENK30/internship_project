const express = require("express");
const Docker = require("dockerode");

const app = express();

const docker = new Docker({
    socketPath: "/var/run/docker.sock",
    timeout: 20000
});

const ALLOWED = "autoheal-sample";

let busy = false;

app.use(express.json({ limit: "2kb" }));

app.get("/health", (req, res) => {
    res.json({ status: "healthy" });
});

app.post("/recover", async (req, res) => {

    if (req.body?.containerName !== ALLOWED) {
        return res.status(403).json({
            error: "Unauthorized container"
        });
    }

    if (busy) {
        return res.status(409).json({
            error: "Recovery already in progress"
        });
    }

    busy = true;

    try {

        const container = docker.getContainer(ALLOWED);
        const info = await container.inspect();

        const labels = info.Config.Labels || {};

        if (
            info.Name !== "/autoheal-sample" ||
            labels["com.docker.compose.project"] !==
                process.env.ALLOWED_PROJECT ||
            labels["com.docker.compose.service"] !==
                "sample-application"
        ) {
            return res.status(403).json({
                error: "Container identity verification failed"
            });
        }

        const action = info.State.Running
            ? "restart"
            : "start";

        if (info.State.Running) {
            await container.restart({ t: 5 });
        } else {
            await container.start();
        }

        console.log("Authorized recovery:", action, ALLOWED);

        return res.json({
            success: true,
            action,
            container: ALLOWED
        });

    } catch (error) {

        console.error(error.message);

        return res.status(500).json({
            error: "Docker recovery failed"
        });

    } finally {
        busy = false;
    }
});

app.listen(7000, "0.0.0.0", () => {
    console.log("Restricted recovery worker running");
});
const Application = require("../models/Application");
const Incident = require("../models/Incident");

const {
    checkHealth,
    recoveryAllowed,
    TARGET
} = require("./healthCheck");

const INTERVAL = 5000;
const THRESHOLD = 3;
const MAX_RETRIES = 2;
const COOLDOWN = 60000;

const RECOVERY_URL =
    "http://recovery-worker:7000/recover";

const firstFailures = new Map();

const sleep = ms =>
    new Promise(resolve => setTimeout(resolve, ms));

let running = false;
let started = false;

async function resolveIncident(incident, application, resolution) {

    const now = new Date();

    incident.status = "resolved";
    incident.recoveredAt = now;
    incident.resolution = resolution;

    incident.downtimeMs =
        now - incident.firstFailureAt;

    if (incident.recoveryStartedAt) {
        incident.recoveryTimeMs =
            now - incident.recoveryStartedAt;
    }

    await incident.save();

    application.status = "healthy";
    application.failureCount = 0;
    application.lastChecked = now;

    await application.save();

    firstFailures.delete(String(application._id));

    console.log("Incident resolved:", String(incident._id));
}

async function escalate(incident, reason) {

    if (incident.status !== "escalated") {

        incident.status = "escalated";
        incident.escalatedAt = new Date();
        incident.lastError = reason;

        await incident.save();

        console.error(
            "[ADMIN ALERT] Recovery exhausted:",
            incident.containerName,
            reason
        );
    }
}

async function monitorApplication(application) {

    // Only the registered, authorized sample is monitored.

    if (
        application.containerName !== "autoheal-sample" ||
        application.url !== TARGET
    ) {
        return;
    }

    const key = String(application._id);

    const health = await checkHealth(application.url);

    application.lastChecked = new Date();

    let incident = await Incident.findOne({
        applicationId: application._id,
        status: {
            $in: ["open", "recovering", "escalated"]
        }
    }).sort({ createdAt: -1 });

    // Healthy application

    if (health.healthy) {

        if (incident) {
            await resolveIncident(
                incident,
                application,
                "Health restored"
            );
        } else {

            application.status = "healthy";
            application.failureCount = 0;

            await application.save();
        }

        firstFailures.delete(key);
        return;
    }

    // Failed health check

    if (!firstFailures.has(key)) {
        firstFailures.set(key, new Date());
    }

    application.status = "unhealthy";
    application.failureCount =
        (application.failureCount || 0) + 1;

    await application.save();

    console.log(
        "Failed check:",
        application.containerName,
        application.failureCount
    );

    if (!incident && application.failureCount < THRESHOLD) {
        return;
    }

    // Create incident after three consecutive failures

    if (!incident) {

        const now = new Date();
        const first = firstFailures.get(key);

        incident = await Incident.create({
            applicationId: application._id,
            applicationName: application.name || "Campus Portal",
            containerName: application.containerName,
            reason: health.reason,
            firstFailureAt: first,
            detectedAt: now,
            detectionTimeMs: now - first
        });

        console.log("Incident created:", String(incident._id));
    }

    // Stop retrying escalated incidents

    if (incident.status === "escalated") {
        return;
    }

    if (incident.recoveryAttempts >= MAX_RETRIES) {

        await escalate(
            incident,
            "Maximum recovery attempts reached"
        );

        return;
    }

    if (!recoveryAllowed(
        incident.recoveryAttempts,
        incident.lastAttemptAt,
        Date.now(),
        MAX_RETRIES,
        COOLDOWN
    )) {
        return;
    }

    // Persist attempt before issuing recovery

    incident.status = "recovering";
    incident.recoveryAttempts += 1;
    incident.lastAttemptAt = new Date();
    incident.recoveryStartedAt ||= new Date();

    await incident.save();

    application.status = "recovering";
    await application.save();

    try {

        const response = await fetch(RECOVERY_URL, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                containerName: application.containerName
            }),

            signal: AbortSignal.timeout(30000),

            redirect: "error"
        });

        if (!response.ok) {
            throw new Error(`Recovery HTTP ${response.status}`);
        }

        // Verify actual health, not just Docker restart success.

        for (let i = 0; i < 6; i++) {

            await sleep(2000);

            const verification =
                await checkHealth(application.url);

            if (verification.healthy) {

                await resolveIncident(
                    incident,
                    application,
                    "Automatic Docker recovery"
                );

                return;
            }
        }

        throw new Error("Post-recovery health check failed");

    } catch (error) {

        incident.status = "open";
        incident.lastError = error.message;

        await incident.save();

        application.status = "unhealthy";

        await application.save();

        if (incident.recoveryAttempts >= MAX_RETRIES) {
            await escalate(incident, error.message);
        }
    }
}

async function tick() {

    if (running) return;

    running = true;

    try {

        const applications = await Application.find();

        for (const application of applications) {

            try {
                await monitorApplication(application);
            } catch (error) {
                console.error("Monitoring error:", error.message);
            }
        }

    } catch (error) {

        console.error("Scheduler error:", error.message);

    } finally {

        running = false;
    }
}

function startMonitor() {

    if (started) return;

    started = true;

    console.log("AutoHeal monitoring started");

    tick();

    setInterval(tick, INTERVAL);
}

module.exports = { startMonitor };
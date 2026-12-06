const fs = require("node:fs");

const FLAG = "/tmp/autoheal-test-fault";

// Remove test faults whenever the sample process starts.
// Normal application behaviour remains unchanged.

function clearFault() {
    try {
        fs.unlinkSync(FLAG);
    } catch (error) {
        if (error.code !== "ENOENT") throw error;
    }
}

clearFault();

function faultSimulator(req, res, next) {

    if (req.path !== "/health") {
        return next();
    }

    let mode;

    try {
        mode = fs.readFileSync(FLAG, "utf8").trim();
    } catch {
        return next();
    }

    if (mode === "http503") {
        return res.status(503).json({
            status: "unhealthy",
            reason: "Controlled HTTP failure test"
        });
    }

    if (mode === "timeout") {

        const timer = setTimeout(() => {
            if (!res.destroyed) {
                res.status(503).json({
                    status: "unhealthy",
                    reason: "Controlled timeout test"
                });
            }
        }, 12000);

        res.on("close", () => clearTimeout(timer));

        return;
    }

    return next();
}

module.exports = faultSimulator;
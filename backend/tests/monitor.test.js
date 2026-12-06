const test = require("node:test");
const assert = require("node:assert/strict");

const {
    checkHealth,
    recoveryAllowed,
    TARGET
} = require("../services/healthCheck");

test("Healthy response", async () => {

    const result = await checkHealth(
        TARGET,
        async () => ({
            ok: true,
            json: async () => ({ status: "healthy" })
        })
    );

    assert.equal(result.healthy, true);
});

test("HTTP failure", async () => {

    const result = await checkHealth(
        TARGET,
        async () => ({ ok: false, status: 503 })
    );

    assert.equal(result.healthy, false);
});

test("Unhealthy JSON response", async () => {

    const result = await checkHealth(
        TARGET,
        async () => ({
            ok: true,
            json: async () => ({ status: "unhealthy" })
        })
    );

    assert.equal(result.healthy, false);
});

test("Timeout or network error", async () => {

    const result = await checkHealth(
        TARGET,
        async () => { throw new Error("Timeout"); }
    );

    assert.equal(result.healthy, false);
});

test("Unauthorized target blocked", async () => {

    const result = await checkHealth(
        "http://mongodb:27017",
        async () => { throw new Error("Must not be called"); }
    );

    assert.equal(result.healthy, false);
    assert.equal(result.reason, "Unauthorized health-check target");
});

test("First recovery allowed", () => {

    assert.equal(
        recoveryAllowed(0, null, Date.now(), 2, 60000),
        true
    );
});

test("Retry limit enforced", () => {

    assert.equal(
        recoveryAllowed(2, null, Date.now(), 2, 60000),
        false
    );
});

test("Recovery cooldown enforced", () => {

    const now = Date.now();

    assert.equal(
        recoveryAllowed(1, new Date(now - 1000), now, 2, 60000),
        false
    );
});

test("Recovery allowed after cooldown", () => {

    const now = Date.now();

    assert.equal(
        recoveryAllowed(1, new Date(now - 61000), now, 2, 60000),
        true
    );
});
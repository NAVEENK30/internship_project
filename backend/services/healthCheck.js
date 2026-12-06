const TARGET = "http://sample-application:4000/health";

async function checkHealth(url, fetcher = fetch) {

    if (url !== TARGET) {
        return {
            healthy: false,
            reason: "Unauthorized health-check target"
        };
    }

    try {

        const response = await fetcher(url, {
            signal: AbortSignal.timeout(3000),
            redirect: "error"
        });

        if (!response.ok) {
            return {
                healthy: false,
                reason: `HTTP ${response.status}`
            };
        }

        const data = await response.json();

        if (data.status !== "healthy") {
            return {
                healthy: false,
                reason: "Unhealthy response"
            };
        }

        return { healthy: true };

    } catch (error) {

        return {
            healthy: false,
            reason: error.message
        };

    }
}

function recoveryAllowed(attempts, lastAttempt, now, max, cooldown) {

    if (attempts >= max) return false;

    if (!lastAttempt) return true;

    return now - new Date(lastAttempt).getTime() >= cooldown;
}

module.exports = {
    checkHealth,
    recoveryAllowed,
    TARGET
};
# AutoHeal - Final Validation Report

## Project

AutoHeal: Automated Application Monitoring and Recovery Using DevOps

## Implementation

- React and Nginx monitoring dashboard
- Express backend and MongoDB
- Docker Compose networking
- Automatic five-second health checks
- Three consecutive failure threshold
- Authorized Docker recovery
- Two recovery attempts and sixty-second cooldown
- Administrator escalation
- GitHub Actions CI and image delivery

## Validated Tests

- Stopped container: 3 successful automatic trials
- HTTP 503: Passed
- Request timeout: Passed
- Retry exhaustion: Passed
- Recovery cooldown: Passed
- Administrator escalation: Passed
- Unauthorized recovery rejection: Passed
- Manual recovery: 3 successful trials
- Database persistence: Passed
- Dashboard regression tests: Passed
- Monitoring unit tests: Passed

## Actual Performance

Automatic recovery experiments:
5

Successful automatic recoveries:
5

Average detection:
9.978 seconds

Average recovery:
4.833 seconds

Average observed downtime:
14.824 seconds

Automatic stopped-container experiment:
19.095 seconds

Manual stopped-container experiment:
16.319 seconds

Relative time reduction:
-17.01 percent

## Experimental Limitations

Manual response delay was simulated as ten seconds.

The timing comparison is based on three stopped-container
trials for each method, not a real administrator population.

A negative reduction indicates automatic recovery was slower.

Observed downtime begins at the first failed health check.

The escalation experiment disables the recovery worker.

The recovery worker has privileged Docker daemon access.
The implementation is intended for trusted local use.

Administrator alerts use the dashboard and API.
Email, SMS and remote cloud deployment are not configured.

## Evidence

results/stage10-20261206-191144/performance-results.csv

results/stage10-20261206-191144/performance-summary.csv

results/stage10-20261206-191144/performance-summary.json

results/stage10-20261206-191144/escalation-evidence.json

## Conclusion

AutoHeal demonstrated automated monitoring, incident
detection, controlled recovery and escalation under
the tested local conditions.

Final GitHub Actions verification is required after push.

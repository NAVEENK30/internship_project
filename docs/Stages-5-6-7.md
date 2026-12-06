# AutoHeal Monitoring and Recovery

## Features

- Health monitoring every five seconds.
- Three consecutive failures trigger an incident.
- Three-second HTTP timeout.
- MongoDB incident persistence.
- Authorized Docker start/restart.
- Maximum two recovery attempts.
- Sixty-second retry cooldown.
- Post-recovery health verification.
- Escalated incidents and administrator alerts API.
- Estimated detection, recovery and downtime metrics.

## Start

docker compose up -d --build --wait

## Monitor

docker compose logs -f backend recovery-worker

## Failure simulation

docker stop autoheal-sample

The scheduler should detect the failure and restart the sample.

## APIs

GET /api/applications
GET /api/incidents
GET /api/incidents/stats
GET /api/incidents/alerts

## Security

Recovery is restricted by container name and Compose labels.
The recovery worker has no published host port.
The backend has no Docker socket mount.
The worker itself has privileged Docker daemon access.
This setup is intended for a trusted local development environment.
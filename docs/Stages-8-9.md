# AutoHeal Stages 8 and 9

## Dashboard
- Live application monitoring
- Incident history
- Recovery analytics
- Detection and recovery timing
- Administrator escalation alerts

## CI/CD
GitHub Actions runs unit tests, validates Docker Compose,
builds application images and publishes images to GHCR.

## Local deployment
powershell -File deploy.ps1

## Testing
powershell -File tests/verify-dashboard.ps1

## Limitations
Remote cloud deployment is not configured.
Alerts are available through the dashboard and API.

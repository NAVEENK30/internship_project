# internship_project
## Final Validation

See docs/Stage-10-Final-Report.md for measured results,
test methodology and limitations.

Latest performance evidence: results/stage10-20261206-191144

## Start AutoHeal

docker compose up -d --build --wait

For a fresh installation, create the external database volume
using docker volume create autoheal_mongo_data.

Register the authorized Campus Portal if needed.

Dashboard: http://localhost:5173

## Demonstration

docker stop autoheal-sample

docker compose logs -f backend recovery-worker

## Verification

node --test backend/tests/monitor.test.js

powershell -File tests/verify-dashboard.ps1

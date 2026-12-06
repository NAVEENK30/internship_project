$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

docker compose up -d --build --wait

if ($LASTEXITCODE -ne 0) {
    throw "AutoHeal deployment failed"
}

docker compose ps

Write-Host "AUTOHEAL DEPLOYMENT SUCCESSFUL" -ForegroundColor Green
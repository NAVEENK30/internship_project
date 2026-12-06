$ErrorActionPreference = "Stop"

$api = "http://127.0.0.1:5173/api"

function Assert($condition, $message) {
    if (-not $condition) {
        throw "$message FAILED"
    }
    Write-Host "$message - PASS" -ForegroundColor Green
}

$front = Invoke-WebRequest "http://127.0.0.1:5173/" -UseBasicParsing
Assert ($front.StatusCode -eq 200) "Dashboard"

$health = Invoke-RestMethod "http://127.0.0.1:5173/health"
Assert ($health.status -eq "healthy" -and $health.database -eq "connected") "Backend and database"

$a = Invoke-WebRequest "$api/applications" -UseBasicParsing
$apps = @($a.Content | ConvertFrom-Json)

Assert (@($apps | Where-Object {
    $_.containerName -eq "autoheal-sample"
}).Count -ge 1) "Application registry"

$i = Invoke-WebRequest "$api/incidents" -UseBasicParsing
$incidents = @($i.Content | ConvertFrom-Json)

$resolved = @($incidents | Where-Object {
    $_.status -eq "resolved" -and
    $_.resolution -eq "Automatic Docker recovery"
})

Assert ($resolved.Count -ge 1) "Automatic recovery incident history"

$s = Invoke-RestMethod "$api/incidents/stats"

Assert ($s.total -ge 1 -and $s.resolved -ge 1 -and $s.automatic -ge 1) "Recovery analytics"

$alerts = Invoke-WebRequest "$api/incidents/alerts" -UseBasicParsing

Assert ($alerts.StatusCode -eq 200) "Administrator alerts API"

Assert ($alerts.Content.TrimStart().StartsWith("[")) "Alerts response format"

Write-Host "ALL DASHBOARD API TESTS PASSED" -ForegroundColor Green

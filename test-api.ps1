param(
  [string]$BaseUrl = "http://localhost:3000/api/v1"
)

$ErrorActionPreference = "Stop"
$pass = 0
$fail = 0

function Test-Step {
  param([string]$Name, [scriptblock]$Script)
  try {
    $result = & $Script
    Write-Host "  PASS  $Name" -ForegroundColor Green
    $global:pass++
  } catch {
    Write-Host "  FAIL  $Name - $_" -ForegroundColor Red
    $global:fail++
  }
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  ModelFleet API Test Suite" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# --- Auth ---
Write-Host "--- Authentication ---" -ForegroundColor Yellow

Test-Step "Health check" {
  $r = Invoke-RestMethod -Uri "$BaseUrl/" -ErrorAction Stop
  if ($r.status -ne "ok") { throw "Expected ok" }
}

$token = $null
Test-Step "Register user" {
  $body = @{ email = "test@modelfleet.ai"; name = "Test User"; password = "test1234" } | ConvertTo-Json
  $r = Invoke-RestMethod -Uri "$BaseUrl/auth/register" -Method Post -Body $body -ContentType "application/json" -ErrorAction Stop
  $global:token = $r.token
  if (-not $r.user.id) { throw "No user id" }
}

$apiKey = $null
Test-Step "Login" {
  $body = @{ email = "test@modelfleet.ai"; password = "test1234" } | ConvertTo-Json
  $r = Invoke-RestMethod -Uri "$BaseUrl/auth/login" -Method Post -Body $body -ContentType "application/json" -ErrorAction Stop
  $global:token = $r.token
  if (-not $r.token) { throw "No token" }
}

Test-Step "Create API key" {
  $headers = @{ Authorization = "Bearer $token" }
  $r = Invoke-RestMethod -Uri "$BaseUrl/auth/api-keys" -Method Post -Headers $headers -ErrorAction Stop
  $global:apiKey = $r.key
  if (-not $r.key) { throw "No api key" }
}

Test-Step "List API keys" {
  $headers = @{ Authorization = "Bearer $token" }
  $r = Invoke-RestMethod -Uri "$BaseUrl/auth/api-keys" -Method Get -Headers $headers -ErrorAction Stop
  if ($r.Count -lt 1) { throw "No keys returned" }
}

# --- Models ---
Write-Host "`n--- Model Registry ---" -ForegroundColor Yellow

$modelId = $null
Test-Step "Create model" {
  $headers = @{ Authorization = "Bearer $token" }
  $body = @{
    name = "qwen3-8b"
    provider = "self-hosted"
    type = "chat"
    huggingFaceId = "Qwen/Qwen3-8B"
  } | ConvertTo-Json
  $r = Invoke-RestMethod -Uri "$BaseUrl/models" -Method Post -Headers $headers -Body $body -ContentType "application/json" -ErrorAction Stop
  $global:modelId = $r.id
  if (-not $r.id) { throw "No model id" }
}

Test-Step "List models" {
  $r = Invoke-RestMethod -Uri "$BaseUrl/models" -ErrorAction Stop
  $found = $r | Where-Object { $_.name -eq "qwen3-8b" }
  if (-not $found) { throw "Model not found in list" }
}

Test-Step "Get model by ID" {
  $r = Invoke-RestMethod -Uri "$BaseUrl/models/$modelId" -ErrorAction Stop
  if ($r.id -ne $modelId) { throw "ID mismatch" }
}

Test-Step "Delete model" {
  $headers = @{ Authorization = "Bearer $token" }
  $r = Invoke-RestMethod -Uri "$BaseUrl/models/$modelId" -Method Delete -Headers $headers -ErrorAction Stop
  if (-not $r.deleted) { throw "Not deleted" }
}

# --- Billing ---
Write-Host "`n--- Billing ---" -ForegroundColor Yellow

Test-Step "Get billing usage" {
  $headers = @{ Authorization = "Bearer $token" }
  $r = Invoke-RestMethod -Uri "$BaseUrl/billing/usage" -Method Get -Headers $headers -ErrorAction Stop
  if ($r.total -eq $null) { throw "No total field" }
}

# --- Metrics ---
Write-Host "`n--- Metrics ---" -ForegroundColor Yellow

Test-Step "Get Prometheus metrics" {
  $r = Invoke-RestMethod -Uri "http://localhost:3000/metrics" -ErrorAction Stop
  if (-not ($r -is [string])) { throw "Expected string response" }
}

# --- Summary ---
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  Results: $pass passed, $fail failed" -ForegroundColor $(if ($fail -gt 0) { "Red" } else { "Green" })
Write-Host "========================================`n" -ForegroundColor Cyan

if ($fail -gt 0) { exit 1 }

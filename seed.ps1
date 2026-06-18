param(
  [string]$BaseUrl = "http://localhost:3000/api/v1"
)

$ErrorActionPreference = "Stop"

# Register user and get token
Write-Host "Registering user..." -ForegroundColor Yellow
$body = @{ email = "admin@modelfleet.ai"; name = "Admin"; password = "admin123" } | ConvertTo-Json
$r = Invoke-RestMethod -Uri "$BaseUrl/auth/register" -Method Post -Body $body -ContentType "application/json"
$token = $r.token
Write-Host "User registered. Token: $($token.Substring(0, 20))..." -ForegroundColor Green

# Seed models
$models = @(
  @{ name = "qwen3-8b"; provider = "self-hosted"; type = "chat"; huggingFaceId = "Qwen/Qwen3-8B" },
  @{ name = "deepseek-r1-distill-8b"; provider = "self-hosted"; type = "coding"; huggingFaceId = "deepseek-ai/DeepSeek-R1-Distill-8B" },
  @{ name = "llama-3.1-8b"; provider = "self-hosted"; type = "reasoning"; huggingFaceId = "meta-llama/Llama-3.1-8B" }
)

$headers = @{ Authorization = "Bearer $token" }

foreach ($m in $models) {
  Write-Host "Creating model: $($m.name)..." -ForegroundColor Yellow
  $body = $m | ConvertTo-Json
  $r = Invoke-RestMethod -Uri "$BaseUrl/models" -Method Post -Headers $headers -Body $body -ContentType "application/json"
  Write-Host "  Created: $($r.id)" -ForegroundColor Green
}

Write-Host "`nSeed complete!" -ForegroundColor Green

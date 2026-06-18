# ModelFleet Benchmarks

> Run these benchmarks after deploying models via ModelFleet to measure performance.

## Methodology

- **Tool**: Custom benchmark script or `openai-bench` against the gateway endpoint
- **Endpoint**: `POST /api/v1/chat/completions` with `Authorization: Bearer <token>`
- **Metrics captured**: Latency, tokens/sec, error rate, GPU utilization
- **Models tested**: Qwen3-8B, DeepSeek-R1-Distill-8B, Llama-3.1-8B

## Quick Benchmark

```powershell
# Test basic latency
$headers = @{ Authorization = "Bearer $token"; "Content-Type" = "application/json" }
$body = '{"messages":[{"role":"user","content":"Hello"}],"max_tokens":50}' | ConvertTo-Json

Measure-Command {
    1..10 | ForEach-Object {
        Invoke-RestMethod -Uri "http://localhost:3000/api/v1/chat/completions" `
            -Method Post -Headers $headers -Body $body
    }
}
```

## Results Template

### Model: Qwen3-8B

| Metric | Value |
|--------|-------|
| GPU | NVIDIA A100 80GB |
| Batch Size | 1 |
| Input tokens | 50 |
| Output tokens | 200 |
| Time to first token (TTFT) | |
| Avg tokens/sec | |
| Peak GPU memory | |
| GPU utilization | |
| Latency p50 | |
| Latency p95 | |
| Latency p99 | |
| Error rate | |

### Model: DeepSeek-R1-Distill-8B

| Metric | Value |
|--------|-------|
| GPU | |
| Batch Size | 1 |
| Input tokens | 50 |
| Output tokens | 200 |
| Time to first token (TTFT) | |
| Avg tokens/sec | |
| Peak GPU memory | |
| GPU utilization | |
| Latency p50 | |
| Latency p95 | |
| Latency p99 | |
| Error rate | |

### Model: Llama-3.1-8B

| Metric | Value |
|--------|-------|
| GPU | |
| Batch Size | 1 |
| Input tokens | 50 |
| Output tokens | 200 |
| Time to first token (TTFT) | |
| Avg tokens/sec | |
| Peak GPU memory | |
| GPU utilization | |
| Latency p50 | |
| Latency p95 | |
| Latency p99 | |
| Error rate | |

## Throughput Benchmark (Concurrent Requests)

| Concurrency | Model | Avg TPS | Latency p50 | Latency p95 | Error Rate |
|-------------|-------|---------|-------------|-------------|------------|
| 1 | Qwen3-8B | | | | |
| 5 | Qwen3-8B | | | | |
| 10 | Qwen3-8B | | | | |
| 1 | DeepSeek | | | | |
| 5 | DeepSeek | | | | |
| 10 | DeepSeek | | | | |
| 1 | Llama | | | | |
| 5 | Llama | | | | |
| 10 | Llama | | | | |

## Autoscaler Benchmark

| Test | GPU Threshold | Instances Before | Instances After | Time to Scale |
|------|---------------|-----------------|-----------------|---------------|
| Scale up >80% | 80% | 1 | 2 | |
| Scale down <30% | 30% | 2 | 1 | |

## Monitoring

View real-time metrics:
- **Prometheus**: `http://<host>:9090`
- **Grafana**: `http://<host>:3001` (admin/admin)
- **API Metrics**: `GET http://localhost:3000/metrics`
- **Model Metrics**: `GET /api/v1/metrics/:modelId` (via API)

## Benchmark Script (PowerShell)

```powershell
# benchmark.ps1 - Run this against your ModelFleet deployment
param(
    [string]$Url = "http://localhost:3000/api/v1/chat/completions",
    [string]$Token,
    [int]$Requests = 10,
    [int]$Concurrency = 1
)

$results = @()
$semaphore = New-Object System.Threading.Semaphore($Concurrency, $Concurrency)
$headers = @{ Authorization = "Bearer $Token"; "Content-Type" = "application/json" }
$body = '{"messages":[{"role":"user","content":"Write a short poem about AI"}],"max_tokens":100}'

$sw = [System.Diagnostics.Stopwatch]::StartNew()

for ($i = 0; $i -lt $Requests; $i++) {
    $null = $semaphore.WaitOne()
    Start-Job -ScriptBlock {
        param($url, $headers, $body)
        $r = Invoke-RestMethod -Uri $url -Method Post -Headers $headers -Body $body
        return $r
    } -ArgumentList $Url, $headers, $body | Out-Null
}

Get-Job | Wait-Job | Receive-Job
$sw.Stop()

Write-Host "Completed $Requests requests in $($sw.Elapsed.TotalSeconds)s"
Write-Host "Avg throughput: $([math]::Round($Requests / $sw.Elapsed.TotalSeconds, 2)) req/s"
```

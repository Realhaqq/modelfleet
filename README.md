# ModelFleet

Self-hosted AI model orchestration platform.

Deploy, monitor, route, and scale open-source LLMs across GPU servers.

## Quick Start

### 1. Start infrastructure

```bash
docker compose up -d postgres redis rabbitmq
```

### 2. Start the API

```bash
cd modelfleet
npm run start:dev
```

API at http://localhost:3000 — Swagger docs at http://localhost:3000/api/docs

### 3. Seed data

```powershell
.\seed.ps1
```

### 4. Run tests

```powershell
.\test-api.ps1
```

## Documentation

- [Architecture](docs/architecture.md) — System design, request flow, deployment flow, ER diagram
- [Benchmarks](docs/benchmarks.md) — Performance test results and methodology

## Environment (`.env`)

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | 3000 | API port |
| `DB_HOST` | localhost | PostgreSQL host |
| `DB_USER` | modelfleet | PostgreSQL user |
| `DB_PASSWORD` | modelfleet | PostgreSQL password |
| `DB_NAME` | modelfleet | PostgreSQL database |
| `REDIS_HOST` | localhost | Redis host |
| `REDIS_PASSWORD` | — | Redis password |
| `RABBITMQ_URL` | `amqp://localhost:5672` | RabbitMQ connection |
| `HF_TOKEN` | — | Hugging Face access token |
| `JWT_SECRET` | modelfleet-secret | JWT signing secret |

## API Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/` | — | Health check |
| `GET` | `/metrics` | — | Prometheus metrics |
| `POST` | `/api/v1/auth/register` | — | Register user |
| `POST` | `/api/v1/auth/login` | — | Login |
| `POST` | `/api/v1/auth/api-keys` | JWT | Create API key |
| `GET` | `/api/v1/models` | — | List models |
| `GET` | `/api/v1/models/:id` | — | Get model |
| `POST` | `/api/v1/models` | JWT | Create model |
| `DELETE` | `/api/v1/models/:id` | JWT | Delete model |
| `POST` | `/api/v1/deploy/:modelId` | JWT | Deploy model |
| `POST` | `/api/v1/deploy/stop/:id` | JWT | Stop deployment |
| `GET` | `/api/v1/deploy/deployments` | JWT | List deployments |
| `POST` | `/api/v1/chat/completions` | JWT | Chat completion |
| `GET` | `/api/v1/metrics` | JWT | Model metrics |
| `GET` | `/api/v1/metrics/:modelId` | JWT | Model metrics detail |
| `GET` | `/api/v1/billing/usage` | JWT | User billing usage |

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | NestJS, TypeORM, PostgreSQL |
| Queue | Redis (Bull), RabbitMQ |
| AI Serving | vLLM |
| Models | Qwen3-8B, DeepSeek-R1-Distill-8B, Llama-3.1-8B |
| Monitoring | Prometheus, Grafana |
| Container | Docker, Docker Compose |
| API Docs | Swagger (OpenAPI) |

## Published Assets

- Source code
- [Documentation](docs/architecture.md)
- [Architecture diagrams](docs/architecture.md) (Mermaid)
- [Benchmarks](docs/benchmarks.md)

# ModelFleet

Self-hosted AI model orchestration platform.

## Quick Start

### 1. Start infrastructure

**Without Docker** — ensure PostgreSQL, Redis, and RabbitMQ are running locally or remotely. Configure via `.env`.

**With Docker** (if available):
```bash
docker compose up -d postgres redis rabbitmq
```

### 2. Start the API

```bash
cd modelfleet
npm run start:dev
```

API runs at http://localhost:3000
Swagger docs at http://localhost:3000/api/docs

### 3. Seed data

```powershell
.\seed.ps1
```

### 4. Run tests

```powershell
.\test-api.ps1
```

### Environment variables (`.env`)

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | 3000 | API port |
| `DB_HOST` | localhost | PostgreSQL host |
| `DB_PORT` | 5432 | PostgreSQL port |
| `DB_USER` | modelfleet | PostgreSQL user |
| `DB_PASSWORD` | modelfleet | PostgreSQL password |
| `DB_NAME` | modelfleet | PostgreSQL database |
| `REDIS_HOST` | localhost | Redis host |
| `REDIS_PORT` | 6379 | Redis port |
| `REDIS_PASSWORD` | | Redis password |
| `RABBITMQ_URL` | amqp://localhost:5672 | RabbitMQ connection string |
| `JWT_SECRET` | modelfleet-secret | JWT signing secret |
| `JWT_EXPIRES_IN` | 7d | JWT expiration |

## API Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/api/v1/` | - | Health check |
| `POST` | `/api/v1/auth/register` | - | Register user |
| `POST` | `/api/v1/auth/login` | - | Login |
| `POST` | `/api/v1/auth/api-keys` | JWT | Create API key |
| `GET` | `/api/v1/auth/api-keys` | JWT | List API keys |
| `GET` | `/api/v1/models` | - | List models |
| `GET` | `/api/v1/models/:id` | - | Get model |
| `POST` | `/api/v1/models` | JWT | Create model |
| `DELETE` | `/api/v1/models/:id` | JWT | Delete model |
| `POST` | `/api/v1/deploy/:modelId` | JWT | Deploy model |
| `POST` | `/api/v1/deploy/stop/:id` | JWT | Stop deployment |
| `GET` | `/api/v1/deploy/deployments` | JWT | List deployments |
| `POST` | `/api/v1/v1/chat/completions` | JWT | Chat completion |
| `GET` | `/api/v1/metrics` | JWT | All metrics |
| `GET` | `/api/v1/metrics/:modelId` | JWT | Model metrics |
| `GET` | `/api/v1/billing/usage` | JWT | User billing |
| `GET` | `/metrics` | - | Prometheus metrics |

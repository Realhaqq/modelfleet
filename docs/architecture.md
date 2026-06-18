# ModelFleet Architecture

## System Overview

ModelFleet is a self-hosted AI model orchestration platform that deploys, monitors, routes, and scales open-source LLMs across GPU servers.

## Architecture Diagram

```mermaid
graph TB
    Internet["Internet / Client"]
    LB["Nginx Load Balancer"]
    GW["AI Gateway<br/>POST /api/v1/chat/completions"]
    AUTH["Auth Service<br/>JWT + API Keys"]
    REG["Model Registry"]
    DEP["Deployment Engine<br/>vLLM + Docker"]
    LBAL["Load Balancer<br/>Round Robin / Least Conn / Weighted"]
    QUEUE["Queue System<br/>Redis Bull + RabbitMQ"]
    METRICS["Metrics Service<br/>Prometheus + Grafana"]
    AUTO["Autoscaler"]
    BILL["Billing Service"]
    
    subgraph GPU["GPU Infrastructure"]
        QWEN["Qwen3-8B<br/>vLLM :8001"]
        DS["DeepSeek-R1-8B<br/>vLLM :8002"]
        LLAMA["Llama-3.1-8B<br/>vLLM :8003"]
    end
    
    subgraph Storage["Storage Layer"]
        PG[("PostgreSQL")]
        RD[("Redis")]
        RMQ[("RabbitMQ")]
    end

    Internet --> LB
    LB --> GW
    GW --> AUTH
    GW --> REG
    GW --> LBAL
    GW --> QUEUE
    GW --> BILL
    LBAL --> GPU
    QUEUE --> GPU
    DEP --> GPU
    AUTO --> GPU
    GPU --> METRICS
    DEP --> PG
    REG --> PG
    AUTH --> PG
    BILL --> PG
    QUEUE --> RD
    QUEUE --> RMQ
    METRICS --> RD
```

## Request Flow

```mermaid
sequenceDiagram
    participant C as Client
    participant GW as API Gateway
    participant AUTH as Auth Service
    participant LB as Load Balancer
    participant M as Model Instance (vLLM)
    participant B as Billing

    C->>GW: POST /api/v1/chat/completions<br/>Authorization: Bearer <token>
    GW->>AUTH: Validate token
    AUTH-->>GW: User ID
    GW->>GW: Classify request (chat/coding/reasoning)
    GW->>REG: Find running model by type
    REG-->>GW: Model endpoint
    GW->>LB: Get best instance
    LB-->>GW: Instance URL
    GW->>M: POST /v1/chat/completions
    M-->>GW: Response with token usage
    GW->>B: Record usage
    B-->>GW: OK
    GW-->>C: OpenAI-compatible response
```

## Deployment Flow

```mermaid
sequenceDiagram
    participant U as User
    participant API as API
    participant BULL as Bull Queue
    participant HF as Hugging Face
    participant D as Docker/vLLM
    participant DB as PostgreSQL

    U->>API: POST /api/v1/deploy/:modelId
    API->>DB: Create deployment (PENDING)
    API->>BULL: Queue deploy job
    BULL->>BULL: Process job
    BULL->>HF: Validate HF_TOKEN
    HF-->>BULL: Token valid
    BULL->>HF: Check model exists
    HF-->>BULL: Model info
    BULL->>DB: Update deployment (STARTING)
    BULL->>BULL: Build docker command
    Note over BULL: docker run -d --gpus device=0<br/>-e HF_TOKEN=...<br/>-p 8001:8000<br/>vllm/vllm-openai<br/>--model Qwen/Qwen3-8B
    BULL->>D: Execute docker command
    D-->>BULL: Container ID
    BULL->>DB: Update deployment (RUNNING)<br/>Set endpoint, gpuNode
    BULL->>DB: Update model status (RUNNING)
    U->>API: GET /api/v1/deploy/deployments
    API-->>U: Deployment status = running
```

## Module Overview

| Module | Responsibility | Endpoints |
|--------|---------------|-----------|
| **Auth Service** | User registration, login, JWT + API key auth | `POST /auth/register`, `POST /auth/login`, `POST /auth/api-keys` |
| **Model Registry** | CRUD for models, tracking status and metadata | `GET /models`, `POST /models`, `DELETE /models/:id` |
| **Deployment Engine** | Deploy/stop models via vLLM Docker containers | `POST /deploy/:modelId`, `POST /deploy/stop/:id` |
| **AI Gateway** | Smart routing, OpenAI-compatible API | `POST /chat/completions`, `POST /chat/completions/async` |
| **Load Balancer** | Distribute traffic across model instances | Internal (3 strategies) |
| **Queue System** | Async request processing via Redis + RabbitMQ | Internal |
| **Metrics Service** | GPU, token, latency monitoring | `GET /metrics`, `GET /api/v1/metrics/:modelId` |
| **Autoscaler** | Scale instances based on GPU usage thresholds | Cron every 30s |
| **Billing Service** | Track token usage and compute cost | `GET /billing/usage` |

## Database Schema

```mermaid
erDiagram
    USERS ||--o{ API_KEYS : has
    USERS ||--o{ BILLING_RECORDS : has
    MODELS ||--o{ DEPLOYMENTS : has
    MODELS ||--o{ METRICS : has
    
    USERS {
        uuid id PK
        string email UK
        string name
        string password
        datetime created_at
    }
    
    API_KEYS {
        uuid id PK
        uuid user_id FK
        string key UK
        datetime created_at
    }
    
    MODELS {
        uuid id PK
        string name
        string provider
        enum type "chat | reasoning | coding"
        enum status "running | stopped | deploying | failed"
        string endpoint
        string gpu_node
        string hugging_face_id
        datetime created_at
    }
    
    DEPLOYMENTS {
        uuid id PK
        uuid model_id FK
        enum status "pending | starting | running | stopped | failed"
        string container_id
        int port
        datetime started_at
        datetime created_at
    }
    
    METRICS {
        uuid id PK
        uuid model_id FK
        float gpu_usage
        float memory_usage
        float tokens_per_second
        int request_count
        int error_count
        float avg_latency_ms
        datetime timestamp
    }
    
    BILLING_RECORDS {
        uuid id PK
        uuid user_id FK
        uuid model_id
        int input_tokens
        int output_tokens
        float cost
        string currency
        datetime created_at
    }
```

## Smart Routing Logic

```
User message
    |
    v
Classify content:
    - Contains "code | function | build | debug | api | ..."  => CODING
    - Contains "reason | explain | analyze | math | ..."      => REASONING
    - Otherwise                                                => CHAT
    |
    v
Lookup running model by type
    |
    v
Load balancer picks instance (round-robin / least-connections / weighted)
    |
    v
Forward request to vLLM endpoint
```

## Infrastructure

```
Docker Compose services:
  - PostgreSQL 16     :5432    (model data, users, billing)
  - Redis 7           :6379    (Bull queues, caching)
  - RabbitMQ 3        :5672    (async messaging)
  - Prometheus        :9090    (metrics collection)
  - Grafana           :3001    (dashboards)
  - API (NestJS)      :3000    (main application)

GPU servers (remote):
  - vLLM containers   :8000+   (model inference)
```

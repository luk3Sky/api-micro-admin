# API-Admin-Micro — Microservice Configuration Management

## What This Is

A configuration management foundation for two JHipster-scaffolded Spring Boot microservices. Consul acts as both the service registry and the config backend (Key/Value store). Config changes are automatically detected and applied **only to the affected microservice** via Consul Watch + Spring `@RefreshScope` — no restart, no message broker.

A Strapi-based admin panel provides a non-Java UI for service health monitoring, Consul KV editing, and manual refresh triggers.

---

## Prerequisites

| Tool         | Version  | Install                                       |
|--------------|----------|-----------------------------------------------|
| Java         | 21 (LTS) | https://adoptium.net/                         |
| Node.js      | 20+      | https://nodejs.org/                           |
| JHipster CLI | 8.x      | `npm install -g generator-jhipster`           |
| Consul       | 1.17+    | `choco install consul` (Windows)              |

---

## Port Assignments

| Service        | Port  | URL                              |
|----------------|-------|----------------------------------|
| Consul UI      | 8500  | http://localhost:8500/ui         |
| data-service   | 8081  | http://localhost:8081            |
| order-service  | 8082  | http://localhost:8082            |
| Strapi admin   | 1337  | http://localhost:1337/admin      |

---

## Starting All Services (separate terminals)

```bash
# Terminal 1 — Consul
consul agent -dev -config-file=consul/agent.hcl

# Terminal 2 — Seed initial config (first run only)
# Windows PowerShell:
.\consul\seed-config.ps1
# Git Bash / WSL:
bash consul/seed-config.sh

# Terminal 3 — data-service
cd data-service
.\gradlew bootRun --args='--spring.profiles.active=dev'

# Terminal 4 — order-service
cd order-service
.\gradlew bootRun --args='--spring.profiles.active=dev'

# Terminal 5 — Strapi admin panel
cd admin-ui
npm run develop
```

---

## Config Change Flow (Automatic)

```
Consul UI or Strapi Config tab
    → PUT /v1/kv/config/data-service/app.feature-flag  value="true"
                      ↓
     Consul blocking query (watch) fires on data-service prefix
                      ↓
  Spring Cloud Consul publishes RefreshEvent in data-service JVM
                      ↓
     @RefreshScope beans in data-service destroyed + recreated
                      ↓
     data-service re-reads app.feature-flag = true
                      ↓
     order-service UNAFFECTED — watches config/order-service/ only
```

---

## Consul KV Structure

```
config/
├── application/
│   └── logging.level.root          = "INFO"
├── data-service/
│   ├── app.feature-flag            = "false"
│   └── app.page-size               = "20"
└── order-service/
    ├── app.max-order-items         = "50"
    └── app.discount-rate           = "0.10"
```

## Validation Guide

See [docs/config-refresh-demo.md](docs/config-refresh-demo.md) for the complete end-to-end validation walkthrough.

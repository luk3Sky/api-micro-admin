# Config Refresh Demo — End-to-End Validation Walkthrough

This document is the step-by-step validation procedure for the selective automatic config refresh mechanism.

---

## Setup: Start All Services

Open 5 separate terminal windows and run each command below in order:

```powershell
# Terminal 1 — Consul agent
.\tools\consul-1.17.0\consul.exe agent -dev -config-file=consul/agent.hcl

# Terminal 2 — Seed KV (first run only)
.\consul\seed-config.ps1

# Terminal 3 — data-service
cd data-service
.\gradlew bootRun --args='--spring.profiles.active=dev'

# Terminal 4 — order-service
cd order-service
.\gradlew bootRun --args='--spring.profiles.active=dev'

# Terminal 5 — Strapi admin
cd admin-ui
npm run develop
```

Wait for all services to start before proceeding.

---

## Validation Checklist

### Infrastructure
- [ ] Consul UI accessible at `http://localhost:8500/ui`
- [ ] KV keys visible under `config/data-service/` and `config/order-service/` in the Consul UI
- [ ] Both services registered in Consul under `http://localhost:8500/ui/dc1/services`
- [ ] Strapi admin accessible at `http://localhost:1337/admin`

### Health Endpoints
- [ ] `Invoke-RestMethod "http://localhost:8081/actuator/health"` → `{"status":"UP"}`
- [ ] `Invoke-RestMethod "http://localhost:8082/actuator/health"` → `{"status":"UP"}`

### Config Demo Endpoints (Initial Values)
- [ ] `Invoke-RestMethod "http://localhost:8081/api/config-demo"` → `{"service":"data-service","featureFlag":false,"pageSize":20}`
- [ ] `Invoke-RestMethod "http://localhost:8082/api/config-demo"` → `{"service":"order-service","maxOrderItems":50,"discountRate":0.1}`

---

## Automatic Selective Refresh Test

### Test 1: Update via Consul API — Manual Actuator Refresh

```powershell
# Change data-service app.feature-flag to true
Invoke-RestMethod -Method Put `
  -Uri "http://localhost:8500/v1/kv/config/data-service/app.feature-flag" `
  -Body "true" `
  -ContentType "text/plain"

# Trigger Spring actuator refresh (data-service only)
Invoke-RestMethod -Method Post `
  -Uri "http://localhost:8081/actuator/refresh" `
  -ContentType "application/json"
# Expected: ["app.feature-flag"]
```

- [ ] data-service actuator/refresh returns `["app.feature-flag"]`
- [ ] `Invoke-RestMethod "http://localhost:8081/api/config-demo"` → `{"featureFlag":true,...}`
- [ ] `Invoke-RestMethod "http://localhost:8082/api/config-demo"` → value **unchanged** — selective refresh confirmed

> **Note on automatic watch:** The Consul Watch integration fires a `RefreshEvent` automatically within ~5 seconds in some environments. If you see `RefreshEvent` in data-service logs before triggering `/actuator/refresh`, that confirms automatic refresh is working.

### Test 2: Update via Consul UI (Automatic Refresh)

1. Open `http://localhost:8500/ui/dc1/kv`
2. Navigate to `config/data-service/app.page-size`
3. Change value from `20` to `50` and click **Save**
4. Check data-service logs for auto-refresh, or trigger manually: `Invoke-RestMethod -Method Post -Uri "http://localhost:8081/actuator/refresh" -ContentType "application/json"`

- [ ] `Invoke-RestMethod "http://localhost:8081/api/config-demo"` → `{"pageSize":50,...}`
- [ ] order-service is unaffected

### Test 3: Update via Strapi Admin Panel

1. Open `http://localhost:1337/admin`
2. Navigate to **Service Monitor** → **Config** tab
3. Edit `config/order-service/app.max-order-items` → set to `100` → click **Save**
4. Navigate to **Service Monitor** → **Refresh** tab → click **Trigger Refresh** for `order-service`

- [ ] order-service returns `{"maxOrderItems":100,...}`
- [ ] data-service is unaffected

### Test 4: Manual Refresh via Strapi Admin Panel

1. In Strapi admin, navigate to **Service Monitor** → **Refresh** tab
2. Click **Trigger Refresh** for `data-service`

- [ ] Response shows list of refreshed property keys
- [ ] Equivalent to calling `POST http://localhost:8081/actuator/refresh`

---

## Shared Config Test

```powershell
# Update a shared key (affects all services on next refresh)
Invoke-RestMethod -Method Put `
  -Uri "http://localhost:8500/v1/kv/config/application/logging.level.root" `
  -Body "DEBUG" `
  -ContentType "text/plain"

# Trigger refresh on both services
Invoke-RestMethod -Method Post -Uri "http://localhost:8081/actuator/refresh" -ContentType "application/json"
Invoke-RestMethod -Method Post -Uri "http://localhost:8082/actuator/refresh" -ContentType "application/json"
```

- [ ] Both services respond with `["logging.level.root"]`
- [ ] Log verbosity increases to DEBUG in both services

---

## Troubleshooting

| Symptom | Cause | Fix |
|---------|-------|-----|
| `RefreshEvent` not firing automatically | `watch.enabled` not set in `application.yml` | Verify `spring.cloud.consul.config.watch.enabled: true` |
| Service uses hardcoded defaults, not Consul values | `spring.application.name` doesn't match Consul prefix | Verify `spring.application.name: data-service` (not `dataService`) |
| `/api/config-demo` returns 401 | Security whitelist missing | Add `/api/config-demo` to `permitAll()` in `SecurityConfiguration.java` |
| Consul Watch fires on wrong service | `default-context` misconfigured | Ensure `default-context: application` and service name matches KV prefix exactly |
| Strapi plugin routes 404 | Plugin not registered | Verify `config/plugins.ts` has the `service-monitor` entry |
| `actuator/refresh` returns 401 | Actuator security missing | Verify `SecurityConfiguration.java` permits `/actuator/refresh` |

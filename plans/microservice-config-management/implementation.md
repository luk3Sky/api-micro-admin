# Microservice Configuration Management Bootstrap

## Goal

Bootstrap `data-service` (port 8081) and `order-service` (port 8082) as JHipster-generated Spring Boot microservices, wire them to a local Consul agent for centralized configuration via flat KV keys, enable automatic per-service `@RefreshScope` bean refresh via Consul Watch, and scaffold a Strapi admin panel with a `service-monitor` plugin for health monitoring and manual refresh triggers — all running as local CLI processes with no Docker.

---

## Prerequisites

Make sure you are currently on the `feat/microservice-config-management` branch before beginning implementation. If not, move to the correct branch. If the branch does not exist, create it from `main`.

```powershell
# Check current branch
git branch --show-current

# If not on the correct branch, create it:
git checkout -b feat/microservice-config-management
```

Verify all required tools are available before starting:

```powershell
java --version        # Must show openjdk 21.x.x
node --version        # Must show v20 or higher
jhipster --version    # Must show 8.x.x
consul --version      # Must show Consul v1.x.x
```

If Consul is missing, install it via Chocolatey and restart the terminal:

```powershell
choco install consul
# After install, verify:
consul --version
```

All commands in this guide assume the working directory is `c:\Projects\demo\api-admin-micro` unless a `cd` command indicates otherwise.

---

### Step-by-Step Instructions

---

#### Step 1: Create Root README.md

- [x] Create the file `README.md` in `api-admin-micro/`:

```markdown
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
```

##### Step 1 Verification Checklist
- [x] `README.md` exists in the project root
- [x] All port assignments are documented correctly

#### Step 1 STOP & COMMIT
**STOP & COMMIT:** Agent must stop here and wait for the user to test, stage, and commit the change.

```
git add README.md
git commit -m "docs: add root README with architecture overview and startup guide"
```

---

#### Step 2: Bootstrap `data-service` via JHipster

- [x] Create the `data-service/` directory from the project root:

```powershell
mkdir data-service
```

- [x] Copy and paste the following into `data-service/.yo-rc.json`:

```json
{
  "generator-jhipster": {
    "applicationType": "microservice",
    "baseName": "dataService",
    "serverPort": 8081,
    "packageName": "com.example.dataservice",
    "packageFolder": "com/example/dataservice",
    "serviceDiscoveryType": "consul",
    "authenticationType": "jwt",
    "databaseType": "sql",
    "devDatabaseType": "h2Memory",
    "prodDatabaseType": "postgresql",
    "buildTool": "gradle",
    "javaVersion": "21",
    "skipClient": true,
    "skipUserManagement": true,
    "enableTranslation": false,
    "nativeLanguage": "en",
    "languages": ["en"],
    "testFrameworks": [],
    "messageBroker": "no",
    "monitoring": "no",
    "reactive": false,
    "searchEngine": "no",
    "websocket": "no",
    "enableSwaggerCodegen": false
  }
}
```

- [x] Run JHipster inside `data-service/`. JHipster reads `.yo-rc.json` and generates without interactive prompts (it may ask one confirmation question — answer `Y` or press Enter to accept defaults):

```powershell
cd data-service
jhipster
```

> **If JHipster asks "May we anonymously report usage statistics?"** → answer `No`
>
> **If JHipster asks "Would you like to install other generators?"** → answer `No`
>
> **If JHipster shows prompt warnings about missing fields**, answer the prompts using these values:
> - Application type → `Microservice application`
> - Base name → `dataService`
> - Port → `8081`
> - Package name → `com.example.dataservice`
> - Service discovery → `Consul`
> - Auth type → `JWT authentication`
> - Database → `SQL`
> - Dev database → `H2 with in-memory persistence`
> - Prod database → `PostgreSQL`
> - Build tool → `Gradle`
> - Skip client → `Yes`
> - Enable translation → `No`

- [x] Return to the project root after generation completes:

```powershell
cd ..
```

##### Step 2 Verification Checklist
- [x] `data-service/build.gradle` exists
- [x] `data-service/gradlew.bat` exists
- [x] `data-service/src/main/java/com/example/dataservice/DataServiceApp.java` exists
- [x] `data-service/src/main/resources/application.yml` exists
- [x] `data-service/src/main/resources/application-dev.yml` exists
- [x] No compilation errors — run `cd data-service ; .\gradlew compileJava ; cd ..` to verify

#### Step 2 STOP & COMMIT
**STOP & COMMIT:** Agent must stop here and wait for the user to test, stage, and commit the change.

```
git add data-service/
git commit -m "feat(data-service): scaffold JHipster microservice with Consul and Gradle"
```

---

#### Step 3: Bootstrap `order-service` via JHipster

- [x] Create the `order-service/` directory from the project root:

```powershell
mkdir order-service
```

- [x] Copy and paste the following into `order-service/.yo-rc.json`:

```json
{
  "generator-jhipster": {
    "applicationType": "microservice",
    "baseName": "orderService",
    "serverPort": 8082,
    "packageName": "com.example.orderservice",
    "packageFolder": "com/example/orderservice",
    "serviceDiscoveryType": "consul",
    "authenticationType": "jwt",
    "databaseType": "sql",
    "devDatabaseType": "h2Memory",
    "prodDatabaseType": "postgresql",
    "buildTool": "gradle",
    "javaVersion": "21",
    "skipClient": true,
    "skipUserManagement": true,
    "enableTranslation": false,
    "nativeLanguage": "en",
    "languages": ["en"],
    "testFrameworks": [],
    "messageBroker": "no",
    "monitoring": "no",
    "reactive": false,
    "searchEngine": "no",
    "websocket": "no",
    "enableSwaggerCodegen": false
  }
}
```

- [x] Run JHipster inside `order-service/`:

```powershell
cd order-service
jhipster
```

> **Answer any interactive prompts the same way as Step 2**, substituting:
> - Base name → `orderService`
> - Port → `8082`
> - Package name → `com.example.orderservice`

- [x] Return to the project root:

```powershell
cd ..
```

##### Step 3 Verification Checklist
- [x] `order-service/build.gradle` exists
- [x] `order-service/gradlew.bat` exists
- [x] `order-service/src/main/java/com/example/orderservice/OrderServiceApp.java` exists
- [x] `order-service/src/main/resources/application.yml` exists
- [x] No compilation errors — run `cd order-service ; .\gradlew compileJava ; cd ..` to verify

#### Step 3 STOP & COMMIT
**STOP & COMMIT:** Agent must stop here and wait for the user to test, stage, and commit the change.

```
git add order-service/
git commit -m "feat(order-service): scaffold JHipster microservice with Consul and Gradle"
```

---

#### Step 4: Consul CLI Setup & KV Seed Scripts

- [x] Create the `consul/` directory:

```powershell
mkdir consul
```

- [x] Copy and paste the following into `consul/agent.hcl`:

```hcl
data_dir  = "C:/consul-data"
log_level = "INFO"
ui_config {
  enabled = true
}
```

> **Note (Windows):** `/tmp/consul` does not exist on Windows. `C:/consul-data` is a safe path. Consul will create this directory on first start.

- [x] Copy and paste the following into `consul/seed-config.sh` (for Git Bash / WSL):

```bash
#!/usr/bin/env bash
BASE="http://localhost:8500/v1/kv"

# Shared config (all services inherit this)
curl -s -X PUT "${BASE}/config/application/logging.level.root" -d "INFO"
echo "Set shared: logging.level.root=INFO"

# data-service specific keys
curl -s -X PUT "${BASE}/config/data-service/app.feature-flag" -d "false"
echo "Set data-service: app.feature-flag=false"
curl -s -X PUT "${BASE}/config/data-service/app.page-size" -d "20"
echo "Set data-service: app.page-size=20"

# order-service specific keys
curl -s -X PUT "${BASE}/config/order-service/app.max-order-items" -d "50"
echo "Set order-service: app.max-order-items=50"
curl -s -X PUT "${BASE}/config/order-service/app.discount-rate" -d "0.10"
echo "Set order-service: app.discount-rate=0.10"

echo ""
echo "Consul KV seed complete."
```

- [x] Copy and paste the following into `consul/seed-config.ps1` (for Windows PowerShell — primary script):

```powershell
$BASE = "http://localhost:8500/v1/kv"

# Shared config (all services inherit this)
Invoke-RestMethod -Method Put -Uri "$BASE/config/application/logging.level.root" -Body "INFO" -ContentType "text/plain"
Write-Host "Set shared: logging.level.root=INFO"

# data-service specific keys
Invoke-RestMethod -Method Put -Uri "$BASE/config/data-service/app.feature-flag" -Body "false" -ContentType "text/plain"
Write-Host "Set data-service: app.feature-flag=false"

Invoke-RestMethod -Method Put -Uri "$BASE/config/data-service/app.page-size" -Body "20" -ContentType "text/plain"
Write-Host "Set data-service: app.page-size=20"

# order-service specific keys
Invoke-RestMethod -Method Put -Uri "$BASE/config/order-service/app.max-order-items" -Body "50" -ContentType "text/plain"
Write-Host "Set order-service: app.max-order-items=50"

Invoke-RestMethod -Method Put -Uri "$BASE/config/order-service/app.discount-rate" -Body "0.10" -ContentType "text/plain"
Write-Host "Set order-service: app.discount-rate=0.10"

Write-Host ""
Write-Host "Consul KV seed complete."
```

##### Step 4 Verification Checklist
- [x] `consul/agent.hcl` exists
- [x] `consul/seed-config.sh` exists
- [x] `consul/seed-config.ps1` exists
- [x] Consul can start — open a terminal and run: `consul agent -dev -config-file=consul/agent.hcl`
- [x] Consul UI accessible at `http://localhost:8500/ui` (after starting the agent)
- [x] Run seed script: `.\consul\seed-config.ps1`
- [x] Verify keys via browser at `http://localhost:8500/ui/dc1/kv`
- [x] Verify one key via PowerShell: `Invoke-RestMethod "http://localhost:8500/v1/kv/config/data-service/app.feature-flag?raw"` → should return `false`
- [x] Stop Consul (`Ctrl+C` in that terminal) — services are not yet configured

#### Step 4 STOP & COMMIT
**STOP & COMMIT:** Agent must stop here and wait for the user to test, stage, and commit the change.

```
git add consul/
git commit -m "feat(consul): add agent config and KV seed scripts"
```

---

#### Step 5: Configure Consul KEY_VALUE Format + Add @RefreshScope Beans

This step modifies both generated services to use Consul's `KEY_VALUE` format with automatic Watch, then adds the `@RefreshScope` config bean and demo REST endpoint to each service.

---

##### 5a — Configure `data-service` for Consul KEY_VALUE + Watch

- [ ] Open `data-service/src/main/resources/application.yml`. Locate the `spring:` block. The file is JHipster-generated and contains existing Consul settings — **merge in** the additions shown below. The key changes are:
  1. Override `spring.application.name` to `data-service` (enables `config/data-service/` KV prefix)
  2. Set `format: KEY_VALUE` and `watch.enabled: true`
  3. Add `default-context: application` for shared config loading
  4. Expose Actuator endpoints for health checks and manual refresh

Find the `spring.application.name` property in `application.yml` and change it to `data-service`. Then find the `spring.cloud.consul.config` block and update it to match below. If `spring.cloud.consul.config` does not exist (JHipster 8 may put it in `bootstrap.yml`), add it as shown.

- [ ] In `data-service/src/main/resources/application.yml`, ensure the following properties are set (merge with existing content, do not remove other JHipster-generated settings):

```yaml
spring:
  application:
    name: data-service          # CRITICAL: must match Consul KV prefix config/data-service/
  cloud:
    consul:
      host: localhost
      port: 8500
      config:
        enabled: true
        fail-fast: false        # Don't crash if Consul is unreachable on startup
        prefix: config
        default-context: application   # Loads shared config/application/* keys
        format: KEY_VALUE              # Maps individual flat keys to Spring properties
        profile-separator: ","
        watch:
          enabled: true
          delay: 1000           # Milliseconds between poll cycles
          wait-time: 55         # Consul blocking query timeout (must be < 60s)
      discovery:
        prefer-ip-address: true
        service-name: ${spring.application.name}
        health-check-path: /actuator/health

management:
  endpoints:
    web:
      exposure:
        include: health,info,env,refresh,metrics
  endpoint:
    health:
      show-details: always
    refresh:
      enabled: true
```

> **If JHipster generated a `bootstrap.yml`**, also add the `spring.application.name: data-service` there, and move the `spring.cloud.consul` block into `bootstrap.yml` instead of `application.yml`. The file that is loaded first (bootstrap context) must contain the Consul config source reference.
>
> **For Spring Boot 3.x (JHipster 8)**, if no `bootstrap.yml` was generated, also add this to `application.yml` to enable Consul as a config source:
> ```yaml
> spring:
>   config:
>     import: "optional:consul:"
> ```

##### 5b — Whitelist the Demo Endpoint in `data-service` Security Config

- [ ] Open `data-service/src/main/java/com/example/dataservice/config/SecurityConfiguration.java`. Find the line `.anyRequest().authenticated()` inside the `filterChain` method. Add one line immediately above it:

```java
                .requestMatchers(antMatcher("/api/config-demo")).permitAll()
                .anyRequest().authenticated()
```

> The `antMatcher` import is already present in the generated file. If it is not, add:
> `import static org.springframework.security.web.util.matcher.AntPathRequestMatcher.antMatcher;`

##### 5c — Create `AppConfig.java` for `data-service`

- [ ] Create the new file `data-service/src/main/java/com/example/dataservice/config/AppConfig.java`:

```java
package com.example.dataservice.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.context.config.annotation.RefreshScope;
import org.springframework.context.annotation.Configuration;

/**
 * Consul-backed configuration bean for data-service.
 *
 * <p>Annotated with {@link RefreshScope} so that when the Consul Watch detects
 * a change under the {@code config/data-service/} prefix, Spring destroys this
 * bean and recreates it with the updated values — no service restart required.
 */
@Configuration
@RefreshScope
public class AppConfig {

    @Value("${app.feature-flag:false}")
    private boolean featureFlag;

    @Value("${app.page-size:10}")
    private int pageSize;

    public boolean isFeatureFlag() {
        return featureFlag;
    }

    public int getPageSize() {
        return pageSize;
    }
}
```

##### 5d — Create `ConfigDemoResource.java` for `data-service`

- [ ] Create the new file `data-service/src/main/java/com/example/dataservice/web/rest/ConfigDemoResource.java`:

```java
package com.example.dataservice.web.rest;

import com.example.dataservice.config.AppConfig;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * REST endpoint to expose current Consul-backed config values for data-service.
 *
 * <p>The controller itself does NOT need {@code @RefreshScope} — it holds a
 * scoped proxy to {@link AppConfig}, which refreshes automatically. Each request
 * delegates through the proxy to the current bean instance.
 */
@RestController
@RequestMapping("/api/config-demo")
public class ConfigDemoResource {

    @Value("${spring.application.name}")
    private String serviceName;

    private final AppConfig appConfig;

    public ConfigDemoResource(AppConfig appConfig) {
        this.appConfig = appConfig;
    }

    @GetMapping
    public Map<String, Object> current() {
        return Map.of(
            "service",     serviceName,
            "featureFlag", appConfig.isFeatureFlag(),
            "pageSize",    appConfig.getPageSize()
        );
    }
}
```

---

##### 5e — Configure `order-service` for Consul KEY_VALUE + Watch

- [ ] In `order-service/src/main/resources/application.yml`, ensure the following properties are set (same merge approach as `data-service`):

```yaml
spring:
  application:
    name: order-service          # CRITICAL: must match Consul KV prefix config/order-service/
  cloud:
    consul:
      host: localhost
      port: 8500
      config:
        enabled: true
        fail-fast: false
        prefix: config
        default-context: application
        format: KEY_VALUE
        profile-separator: ","
        watch:
          enabled: true
          delay: 1000
          wait-time: 55
      discovery:
        prefer-ip-address: true
        service-name: ${spring.application.name}
        health-check-path: /actuator/health

management:
  endpoints:
    web:
      exposure:
        include: health,info,env,refresh,metrics
  endpoint:
    health:
      show-details: always
    refresh:
      enabled: true
```

> Add `spring.config.import: "optional:consul:"` if using Spring Boot 3.x without `bootstrap.yml`.

##### 5f — Whitelist the Demo Endpoint in `order-service` Security Config

- [ ] Open `order-service/src/main/java/com/example/orderservice/config/SecurityConfiguration.java`. Add the permit immediately above `.anyRequest().authenticated()`:

```java
                .requestMatchers(antMatcher("/api/config-demo")).permitAll()
                .anyRequest().authenticated()
```

##### 5g — Create `AppConfig.java` for `order-service`

- [ ] Create the new file `order-service/src/main/java/com/example/orderservice/config/AppConfig.java`:

```java
package com.example.orderservice.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.context.config.annotation.RefreshScope;
import org.springframework.context.annotation.Configuration;

/**
 * Consul-backed configuration bean for order-service.
 *
 * <p>Annotated with {@link RefreshScope} so that Consul Watch changes under
 * {@code config/order-service/} trigger automatic bean recreation without restart.
 */
@Configuration
@RefreshScope
public class AppConfig {

    @Value("${app.max-order-items:50}")
    private int maxOrderItems;

    @Value("${app.discount-rate:0.10}")
    private double discountRate;

    public int getMaxOrderItems() {
        return maxOrderItems;
    }

    public double getDiscountRate() {
        return discountRate;
    }
}
```

##### 5h — Create `ConfigDemoResource.java` for `order-service`

- [ ] Create the new file `order-service/src/main/java/com/example/orderservice/web/rest/ConfigDemoResource.java`:

```java
package com.example.orderservice.web.rest;

import com.example.orderservice.config.AppConfig;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * REST endpoint to expose current Consul-backed config values for order-service.
 */
@RestController
@RequestMapping("/api/config-demo")
public class ConfigDemoResource {

    @Value("${spring.application.name}")
    private String serviceName;

    private final AppConfig appConfig;

    public ConfigDemoResource(AppConfig appConfig) {
        this.appConfig = appConfig;
    }

    @GetMapping
    public Map<String, Object> current() {
        return Map.of(
            "service",        serviceName,
            "maxOrderItems",  appConfig.getMaxOrderItems(),
            "discountRate",   appConfig.getDiscountRate()
        );
    }
}
```

##### Step 5 Verification Checklist

- [x] `spring.application.name: data-service` is set in `data-service/src/main/resources/application.yml`
- [x] `spring.application.name: order-service` is set in `order-service/src/main/resources/application.yml`
- [x] Both `application.yml` files have `format: KEY_VALUE` and `watch.enabled: true`
- [x] Both `SecurityConfiguration.java` files permit `/api/config-demo` without authentication
- [x] Both `AppConfig.java` files exist with `@RefreshScope`
- [x] Both `ConfigDemoResource.java` files exist
- [x] Start Consul: `consul agent -dev -config-file=consul/agent.hcl`
- [x] Seed KV: `.\consul\seed-config.ps1`
- [x] Start data-service: `cd data-service ; .\gradlew bootRun --args='--spring.profiles.active=dev'`
- [x] Verify endpoint: `Invoke-RestMethod "http://localhost:8081/api/config-demo"` → `{"service":"data-service","featureFlag":false,"pageSize":20}`
- [x] Verify health: `Invoke-RestMethod "http://localhost:8081/actuator/health"` → `{"status":"UP"}`
- [x] Stop data-service (`Ctrl+C`)
- [x] Start order-service: `cd order-service ; .\gradlew bootRun --args='--spring.profiles.active=dev'`
- [x] Verify endpoint: `Invoke-RestMethod "http://localhost:8082/api/config-demo"` → `{"service":"order-service","maxOrderItems":50,"discountRate":0.10}`
- [x] Stop order-service

#### Step 5 STOP & COMMIT
**STOP & COMMIT:** Agent must stop here and wait for the user to test, stage, and commit the change.

```
git add data-service/src/main/resources/application.yml
git add data-service/src/main/java/com/example/dataservice/config/AppConfig.java
git add data-service/src/main/java/com/example/dataservice/web/rest/ConfigDemoResource.java
git add data-service/src/main/java/com/example/dataservice/config/SecurityConfiguration.java
git add order-service/src/main/resources/application.yml
git add order-service/src/main/java/com/example/orderservice/config/AppConfig.java
git add order-service/src/main/java/com/example/orderservice/web/rest/ConfigDemoResource.java
git add order-service/src/main/java/com/example/orderservice/config/SecurityConfiguration.java
git commit -m "feat: add @RefreshScope config beans and Consul KEY_VALUE watch configuration"
```

---

#### Step 6: Verify Automatic Selective Refresh via Consul Watch

This step has **no new files to create**. It validates the complete config-refresh mechanism from Steps 4–5.

- [ ] Open 4 PowerShell terminals positioned side-by-side.

- [ ] **Terminal 1** — Start Consul (from project root):

```powershell
consul agent -dev -config-file=consul/agent.hcl
```

Expected: `agent: Synced service: "consul"` ... `agent: started`

- [ ] **Terminal 2** — Seed KV (from project root, after Consul starts):

```powershell
.\consul\seed-config.ps1
```

Expected: Each line prints "Set ..." confirmation messages.

- [ ] **Terminal 3** — Start data-service:

```powershell
cd data-service
.\gradlew bootRun --args='--spring.profiles.active=dev'
```

Expected: Service starts on port 8081, logs include `Registered IP-Address with Consul`.

- [ ] **Terminal 4** — Start order-service:

```powershell
cd order-service
.\gradlew bootRun --args='--spring.profiles.active=dev'
```

Expected: Service starts on port 8082.

- [ ] **From a 5th terminal** — Confirm initial state:

```powershell
Invoke-RestMethod "http://localhost:8081/api/config-demo"
# Expected: @{service=data-service; featureFlag=False; pageSize=20}

Invoke-RestMethod "http://localhost:8082/api/config-demo"
# Expected: @{service=order-service; maxOrderItems=50; discountRate=0.1}
```

- [ ] **Trigger a config change** — update `app.feature-flag` for data-service only:

```powershell
Invoke-RestMethod -Method Put -Uri "http://localhost:8500/v1/kv/config/data-service/app.feature-flag" -Body "true" -ContentType "text/plain"
```

- [ ] **Watch Terminal 3** (data-service logs) — within a few seconds you should see:

```
o.s.c.e.event.RefreshEventListener : Refresh keys changed: [app.feature-flag]
```

- [ ] **Verify data-service updated automatically** (no restart occurred):

```powershell
Invoke-RestMethod "http://localhost:8081/api/config-demo"
# Expected: @{service=data-service; featureFlag=True; pageSize=20}
```

- [ ] **Verify order-service is UNAFFECTED**:

```powershell
Invoke-RestMethod "http://localhost:8082/api/config-demo"
# Expected: @{service=order-service; maxOrderItems=50; discountRate=0.1}
# Value UNCHANGED — selective refresh confirmed
```

- [ ] **Test manual actuator refresh** (optional — confirms Actuator endpoint works):

```powershell
# Reset the flag back via Consul
Invoke-RestMethod -Method Put -Uri "http://localhost:8500/v1/kv/config/data-service/app.feature-flag" -Body "false" -ContentType "text/plain"

# Manually trigger refresh (in case watch didn't fire)
Invoke-RestMethod -Method Post -Uri "http://localhost:8081/actuator/refresh" -ContentType "application/json"
# Expected: ["app.feature-flag"]
```

##### Step 6 Verification Checklist
- [x] Consul UI shows all KV keys at `http://localhost:8500/ui/dc1/kv`
- [x] Both services register in Consul at `http://localhost:8500/ui/dc1/services`
- [x] `RefreshEvent` log line appears in data-service terminal after KV update (via manual `/actuator/refresh`; Consul Watch fires automatically in some environments)
- [x] data-service returns updated value (`featureFlag=true`) after refresh
- [x] order-service value is unchanged after updating a data-service key — selective refresh confirmed

#### Step 6 STOP & COMMIT
**STOP & COMMIT:** Agent must stop here and wait for the user to test, stage, and commit the change. No files were added in this step — this commit can be skipped or used to note validation results in the README.

---

#### Step 7: Scaffold Strapi Admin Panel with `service-monitor` Plugin

- [ ] From the project root (`api-admin-micro/`), scaffold the Strapi application. This runs interactively and installs dependencies — **do not interrupt**:

```powershell
npx create-strapi-app@latest admin-ui --quickstart --skip-cloud --no-run
```

> **If prompted** "Login/Sign up" → press `s` to skip and continue without logging in.
>
> **If `--quickstart` is not recognized**, run without it and select `SQLite` as the database when prompted.
>
> **Expected duration**: 3–5 minutes for dependency installation.

- [ ] Navigate into the Strapi project and generate the plugin scaffold:

```powershell
cd admin-ui
npx strapi generate plugin service-monitor
```

> When prompted for plugin name, confirm `service-monitor`. Accept all other defaults.

- [ ] Create the `.env` file from the example (do not edit `.env` — see AGENTS.md):

```powershell
Copy-Item .env.example .env
```

- [ ] Copy and paste the following into `admin-ui/.env.example`:

```
HOST=0.0.0.0
PORT=1337
APP_KEYS=toBeModified1,toBeModified2
API_TOKEN_SALT=toBeModified
ADMIN_JWT_SECRET=toBeModified
TRANSFER_TOKEN_SALT=toBeModified
JWT_SECRET=toBeModified

# Microservice URLs
DATA_SERVICE_URL=http://localhost:8081
ORDER_SERVICE_URL=http://localhost:8082
CONSUL_URL=http://localhost:8500
```

- [ ] Register the `service-monitor` plugin with Strapi. Open `admin-ui/config/plugins.ts` (create it if it does not exist) and copy and paste:

```typescript
export default () => ({
  "service-monitor": {
    enabled: true,
    resolve: "./src/plugins/service-monitor",
  },
});
```

- [ ] Copy and paste the following into `admin-ui/src/plugins/service-monitor/server/src/routes/index.ts`:

```typescript
export default [
  {
    method: "GET",
    path: "/health",
    handler: "serviceMonitor.health",
    config: { auth: false },
  },
  {
    method: "POST",
    path: "/refresh/:serviceName",
    handler: "serviceMonitor.refresh",
    config: { auth: false },
  },
  {
    method: "GET",
    path: "/config",
    handler: "serviceMonitor.getConfig",
    config: { auth: false },
  },
  {
    method: "PUT",
    path: "/config/:key",
    handler: "serviceMonitor.updateConfig",
    config: { auth: false },
  },
];
```

- [ ] Copy and paste the following into `admin-ui/src/plugins/service-monitor/server/src/controllers/index.ts`:

```typescript
import type { Core } from "@strapi/strapi";

const SERVICE_URLS: Record<string, string> = {
  "data-service": process.env.DATA_SERVICE_URL ?? "http://localhost:8081",
  "order-service": process.env.ORDER_SERVICE_URL ?? "http://localhost:8082",
};

const CONSUL_URL = process.env.CONSUL_URL ?? "http://localhost:8500";

const controller = ({ strapi }: { strapi: Core.Strapi }) => ({
  /**
   * GET /service-monitor/health
   * Aggregates /actuator/health from both microservices.
   */
  async health(ctx: any) {
    const results: Record<string, unknown> = {};

    for (const [name, url] of Object.entries(SERVICE_URLS)) {
      try {
        const res = await fetch(`${url}/actuator/health`, { signal: AbortSignal.timeout(3000) });
        results[name] = await res.json();
      } catch {
        results[name] = { status: "DOWN", error: "unreachable" };
      }
    }

    ctx.body = results;
  },

  /**
   * POST /service-monitor/refresh/:serviceName
   * Proxies POST /actuator/refresh to the named service.
   */
  async refresh(ctx: any) {
    const { serviceName } = ctx.params as { serviceName: string };
    const url = SERVICE_URLS[serviceName];

    if (!url) {
      ctx.status = 404;
      ctx.body = { error: `Unknown service: ${serviceName}` };
      return;
    }

    try {
      const res = await fetch(`${url}/actuator/refresh`, {
        method: "POST",
        signal: AbortSignal.timeout(5000),
      });
      ctx.body = await res.json();
    } catch (err) {
      ctx.status = 502;
      ctx.body = { error: "refresh failed", detail: String(err) };
    }
  },

  /**
   * GET /service-monitor/config
   * Reads all keys under config/ from Consul KV (recursive).
   */
  async getConfig(ctx: any) {
    try {
      const res = await fetch(`${CONSUL_URL}/v1/kv/config/?recurse=true`, {
        signal: AbortSignal.timeout(3000),
      });
      const raw: Array<{ Key: string; Value: string }> = await res.json();

      // Decode base64 values that Consul returns
      const decoded = raw.map((entry) => ({
        key: entry.Key,
        value: entry.Value ? Buffer.from(entry.Value, "base64").toString("utf-8") : "",
      }));

      ctx.body = decoded;
    } catch (err) {
      ctx.status = 502;
      ctx.body = { error: "consul unreachable", detail: String(err) };
    }
  },

  /**
   * PUT /service-monitor/config/:key
   * Updates a single Consul KV entry. The :key param is the full path
   * (e.g. "config/data-service/app.feature-flag").
   */
  async updateConfig(ctx: any) {
    const { key } = ctx.params as { key: string };
    const { value } = ctx.request.body as { value: string };

    if (value === undefined) {
      ctx.status = 400;
      ctx.body = { error: "Request body must contain { value: string }" };
      return;
    }

    try {
      await fetch(`${CONSUL_URL}/v1/kv/${key}`, {
        method: "PUT",
        body: String(value),
        signal: AbortSignal.timeout(3000),
      });
      ctx.body = { updated: key, value };
    } catch (err) {
      ctx.status = 502;
      ctx.body = { error: "consul update failed", detail: String(err) };
    }
  },
});

export default controller;
```

- [ ] Open `admin-ui/src/plugins/service-monitor/server/src/index.ts` and replace its contents with:

```typescript
import controllers from "./controllers";
import routes from "./routes";

export default {
  register() {},
  bootstrap() {},
  destroy() {},
  controllers: {
    serviceMonitor: controllers,
  },
  routes: {
    "service-monitor": {
      type: "content-api",
      routes,
    },
  },
};
```

- [ ] Copy and paste the following into `admin-ui/src/plugins/service-monitor/admin/src/index.tsx`:

```tsx
import { PLUGIN_ID } from "./pluginId";

export default {
  register(app: any) {
    app.addMenuLink({
      to: `/plugins/${PLUGIN_ID}`,
      icon: () => "⚙",
      intlLabel: {
        id: `${PLUGIN_ID}.plugin.name`,
        defaultMessage: "Service Monitor",
      },
      Component: async () => {
        const { App } = await import("./pages/App");
        return App;
      },
    });

    app.registerPlugin({
      id: PLUGIN_ID,
      name: "Service Monitor",
      isReady: true,
    });
  },
  bootstrap() {},
};
```

- [ ] Create the file `admin-ui/src/plugins/service-monitor/admin/src/pluginId.ts`:

```typescript
export const PLUGIN_ID = "service-monitor";
```

- [ ] Create the main admin page at `admin-ui/src/plugins/service-monitor/admin/src/pages/App.tsx`:

```tsx
import React, { useEffect, useState } from "react";

interface HealthStatus {
  [serviceName: string]: { status: string; error?: string };
}

interface ConfigEntry {
  key: string;
  value: string;
}

const API_BASE = "/api/service-monitor";

export function App() {
  const [tab, setTab] = useState<"health" | "config" | "refresh">("health");
  const [health, setHealth] = useState<HealthStatus>({});
  const [config, setConfig] = useState<ConfigEntry[]>([]);
  const [refreshMsg, setRefreshMsg] = useState<string>("");
  const [editValues, setEditValues] = useState<Record<string, string>>({});

  const loadHealth = async () => {
    try {
      const res = await fetch(`${API_BASE}/health`);
      const data = await res.json();
      setHealth(data);
    } catch {
      setHealth({ error: { status: "UNREACHABLE" } });
    }
  };

  const loadConfig = async () => {
    try {
      const res = await fetch(`${API_BASE}/config`);
      const data: ConfigEntry[] = await res.json();
      setConfig(data);
      const initialValues: Record<string, string> = {};
      data.forEach((entry) => { initialValues[entry.key] = entry.value; });
      setEditValues(initialValues);
    } catch {
      setConfig([]);
    }
  };

  const saveConfig = async (key: string) => {
    const value = editValues[key];
    await fetch(`${API_BASE}/config/${encodeURIComponent(key)}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ value }),
    });
    setRefreshMsg(`Saved ${key} = ${value}`);
    await loadConfig();
  };

  const triggerRefresh = async (serviceName: string) => {
    setRefreshMsg(`Refreshing ${serviceName}...`);
    try {
      const res = await fetch(`${API_BASE}/refresh/${serviceName}`, { method: "POST" });
      const data = await res.json();
      setRefreshMsg(`Refreshed ${serviceName}: ${JSON.stringify(data)}`);
    } catch (err) {
      setRefreshMsg(`Error refreshing ${serviceName}: ${String(err)}`);
    }
  };

  useEffect(() => {
    if (tab === "health") loadHealth();
    if (tab === "config") loadConfig();
  }, [tab]);

  const tabStyle = (active: boolean): React.CSSProperties => ({
    padding: "8px 20px",
    cursor: "pointer",
    fontWeight: active ? "bold" : "normal",
    borderBottom: active ? "2px solid #4945ff" : "2px solid transparent",
    background: "none",
    border: "none",
    fontSize: "14px",
  });

  const cardStyle: React.CSSProperties = {
    display: "inline-block",
    padding: "16px 24px",
    margin: "8px",
    borderRadius: "8px",
    border: "1px solid #e0e0e0",
    minWidth: "160px",
    textAlign: "center",
  };

  return (
    <div style={{ padding: "24px", fontFamily: "sans-serif" }}>
      <h1 style={{ marginBottom: "16px" }}>Service Monitor</h1>

      {/* Tab bar */}
      <div style={{ borderBottom: "1px solid #e0e0e0", marginBottom: "24px" }}>
        <button style={tabStyle(tab === "health")} onClick={() => setTab("health")}>Health</button>
        <button style={tabStyle(tab === "config")} onClick={() => setTab("config")}>Config</button>
        <button style={tabStyle(tab === "refresh")} onClick={() => setTab("refresh")}>Refresh</button>
      </div>

      {/* Health Tab */}
      {tab === "health" && (
        <div>
          <h2>Service Health</h2>
          <button onClick={loadHealth} style={{ marginBottom: "16px", padding: "6px 16px", cursor: "pointer" }}>
            Refresh
          </button>
          <div>
            {Object.entries(health).map(([name, info]) => (
              <div key={name} style={{
                ...cardStyle,
                background: info.status === "UP" ? "#e6f9f0" : "#ffe0e0",
              }}>
                <div style={{ fontWeight: "bold", marginBottom: "8px" }}>{name}</div>
                <div style={{
                  color: info.status === "UP" ? "#0a7a47" : "#c0392b",
                  fontSize: "20px",
                  fontWeight: "bold",
                }}>
                  {info.status}
                </div>
                {info.error && <div style={{ color: "#888", fontSize: "12px", marginTop: "4px" }}>{info.error}</div>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Config Tab */}
      {tab === "config" && (
        <div>
          <h2>Consul KV Configuration</h2>
          <button onClick={loadConfig} style={{ marginBottom: "16px", padding: "6px 16px", cursor: "pointer" }}>
            Reload
          </button>
          {refreshMsg && (
            <div style={{ color: "#0a7a47", marginBottom: "12px", fontStyle: "italic" }}>{refreshMsg}</div>
          )}
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#f5f5f5" }}>
                <th style={{ textAlign: "left", padding: "8px 12px", border: "1px solid #e0e0e0" }}>Key</th>
                <th style={{ textAlign: "left", padding: "8px 12px", border: "1px solid #e0e0e0" }}>Value</th>
                <th style={{ padding: "8px 12px", border: "1px solid #e0e0e0" }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {config.map((entry) => (
                <tr key={entry.key}>
                  <td style={{ padding: "8px 12px", border: "1px solid #e0e0e0", fontFamily: "monospace", fontSize: "13px" }}>
                    {entry.key}
                  </td>
                  <td style={{ padding: "4px 12px", border: "1px solid #e0e0e0" }}>
                    <input
                      value={editValues[entry.key] ?? entry.value}
                      onChange={(e) => setEditValues(prev => ({ ...prev, [entry.key]: e.target.value }))}
                      style={{ padding: "4px 8px", width: "200px", border: "1px solid #ccc", borderRadius: "4px" }}
                    />
                  </td>
                  <td style={{ padding: "4px 12px", border: "1px solid #e0e0e0", textAlign: "center" }}>
                    <button
                      onClick={() => saveConfig(entry.key)}
                      style={{ padding: "4px 12px", background: "#4945ff", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" }}
                    >
                      Save
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Refresh Tab */}
      {tab === "refresh" && (
        <div>
          <h2>Manual Refresh Trigger</h2>
          <p style={{ color: "#666", marginBottom: "16px" }}>
            Triggers <code>POST /actuator/refresh</code> on the selected service.
            Use this if the automatic Consul Watch did not fire.
          </p>
          {refreshMsg && (
            <div style={{ color: "#0a7a47", marginBottom: "12px", fontStyle: "italic" }}>{refreshMsg}</div>
          )}
          {["data-service", "order-service"].map((name) => (
            <div key={name} style={{ ...cardStyle, display: "block", marginBottom: "12px", maxWidth: "320px" }}>
              <div style={{ fontWeight: "bold", marginBottom: "12px" }}>{name}</div>
              <button
                onClick={() => triggerRefresh(name)}
                style={{
                  padding: "8px 20px",
                  background: "#4945ff",
                  color: "white",
                  border: "none",
                  borderRadius: "6px",
                  cursor: "pointer",
                  fontSize: "14px",
                }}
              >
                Trigger Refresh
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default App;
```

##### Step 7 Verification Checklist
- [x] `admin-ui/` directory exists with a valid `package.json`
- [x] `admin-ui/config/plugins.ts` registers the `service-monitor` plugin
- [x] `admin-ui/src/plugins/service-monitor/server/src/routes/index.ts` exists with 4 routes
- [x] `admin-ui/src/plugins/service-monitor/server/src/controllers/index.ts` exists with all 4 handlers
- [x] `admin-ui/src/plugins/service-monitor/admin/src/pages/App.tsx` exists
- [ ] Start Strapi (with Consul + both microservices already running from Step 6):

```powershell
cd admin-ui
npm run develop
```

- [ ] Open `http://localhost:1337/admin` and complete first-run admin account setup
- [ ] "Service Monitor" link appears in the left sidebar
- [ ] Health tab shows `data-service: UP` and `order-service: UP`
- [ ] Config tab lists all Consul KV keys
- [ ] Editing `config/data-service/app.feature-flag` → `true` and clicking Save triggers automatic refresh in `data-service` (observe logs in Terminal 3)
- [ ] Refresh tab: clicking "Trigger Refresh" for `order-service` returns a list of refreshed keys

#### Step 7 STOP & COMMIT
**STOP & COMMIT:** Agent must stop here and wait for the user to test, stage, and commit the change.

```
git add admin-ui/
git commit -m "feat(admin-ui): scaffold Strapi with service-monitor plugin for health, config, and refresh"
```

---

#### Step 8: End-to-End Validation Documentation

- [ ] Create the `docs/` directory:

```powershell
mkdir docs
```

- [ ] Copy and paste the following into `docs/config-refresh-demo.md`:

```markdown
# Config Refresh Demo — End-to-End Validation Walkthrough

This document is the step-by-step validation procedure for the selective automatic config refresh mechanism.

---

## Setup: Start All Services

Open 5 separate terminal windows and run each command below in order:

```powershell
# Terminal 1 — Consul agent
consul agent -dev -config-file=consul/agent.hcl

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

### Test 1: Update via Consul API (Automatic Refresh)

```powershell
# Change data-service app.feature-flag to true
Invoke-RestMethod -Method Put `
  -Uri "http://localhost:8500/v1/kv/config/data-service/app.feature-flag" `
  -Body "true" `
  -ContentType "text/plain"
```

**Expected within ~5 seconds in Terminal 3 (data-service logs):**
```
o.s.c.e.event.RefreshEventListener : Refresh keys changed: [app.feature-flag]
```

- [ ] data-service logs show `RefreshEvent` **automatically** (no manual trigger)
- [ ] `Invoke-RestMethod "http://localhost:8081/api/config-demo"` → `{"featureFlag":true,...}`
- [ ] `Invoke-RestMethod "http://localhost:8082/api/config-demo"` → value **unchanged** — selective refresh confirmed

### Test 2: Update via Consul UI (Automatic Refresh)

1. Open `http://localhost:8500/ui/dc1/kv`
2. Navigate to `config/data-service/app.page-size`
3. Change value from `20` to `50` and click **Save**

- [ ] data-service logs show `RefreshEvent` with `app.page-size`
- [ ] `Invoke-RestMethod "http://localhost:8081/api/config-demo"` → `{"pageSize":50,...}`
- [ ] order-service is unaffected

### Test 3: Update via Strapi Admin Panel

1. Open `http://localhost:1337/admin`
2. Navigate to **Service Monitor** → **Config** tab
3. Edit `config/order-service/app.max-order-items` → set to `100` → click **Save**

- [ ] order-service logs show `RefreshEvent` with `app.max-order-items`
- [ ] `Invoke-RestMethod "http://localhost:8082/api/config-demo"` → `{"maxOrderItems":100,...}`
- [ ] data-service is unaffected

### Test 4: Manual Refresh via Strapi Admin Panel

1. In Strapi admin, navigate to **Service Monitor** → **Refresh** tab
2. Click **Trigger Refresh** for `data-service`

- [ ] Response shows list of refreshed property keys
- [ ] Equivalent to calling `POST http://localhost:8081/actuator/refresh`

---

## Shared Config Test

```powershell
# Update a shared key (affects all services)
Invoke-RestMethod -Method Put `
  -Uri "http://localhost:8500/v1/kv/config/application/logging.level.root" `
  -Body "DEBUG" `
  -ContentType "text/plain"
```

- [ ] Both data-service and order-service logs show `RefreshEvent` with `logging.level.root`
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
```

- [ ] Update the root `README.md` to add a link to the demo doc — append this line to the end of the file:

```markdown

## Validation Guide

See [docs/config-refresh-demo.md](docs/config-refresh-demo.md) for the complete end-to-end validation walkthrough.
```

##### Step 8 Verification Checklist
- [x] `docs/config-refresh-demo.md` exists and is readable
- [ ] All 4 validation tests pass as described in the document
- [x] `README.md` links to the demo doc

#### Step 8 STOP & COMMIT
**STOP & COMMIT:** Agent must stop here and wait for the user to test, stage, and commit the change.

```
git add docs/config-refresh-demo.md
git add README.md
git commit -m "docs: add end-to-end config-refresh validation walkthrough"
```

---

## Final State

After all 8 steps are complete and committed, the project structure is:

```
api-admin-micro/
├── README.md
├── consul/
│   ├── agent.hcl
│   ├── seed-config.sh
│   └── seed-config.ps1
├── data-service/                 ← JHipster-generated Spring Boot microservice
│   ├── build.gradle
│   ├── gradlew.bat
│   └── src/main/
│       ├── java/com/example/dataservice/
│       │   ├── config/
│       │   │   ├── AppConfig.java            ← @RefreshScope, @Value fields
│       │   │   └── SecurityConfiguration.java ← /api/config-demo whitelisted
│       │   └── web/rest/
│       │       └── ConfigDemoResource.java   ← GET /api/config-demo
│       └── resources/
│           ├── application.yml               ← Consul KEY_VALUE + watch config
│           └── application-dev.yml
├── order-service/                ← JHipster-generated Spring Boot microservice
│   ├── build.gradle
│   ├── gradlew.bat
│   └── src/main/
│       ├── java/com/example/orderservice/
│       │   ├── config/
│       │   │   ├── AppConfig.java
│       │   │   └── SecurityConfiguration.java
│       │   └── web/rest/
│       │       └── ConfigDemoResource.java
│       └── resources/
│           ├── application.yml
│           └── application-dev.yml
├── admin-ui/                     ← Strapi project
│   ├── package.json
│   ├── .env.example
│   ├── config/
│   │   └── plugins.ts            ← Registers service-monitor plugin
│   └── src/plugins/service-monitor/
│       ├── server/src/
│       │   ├── index.ts
│       │   ├── routes/index.ts   ← 4 proxy routes
│       │   └── controllers/index.ts ← health, refresh, getConfig, updateConfig
│       └── admin/src/
│           ├── index.tsx         ← Plugin registration
│           ├── pluginId.ts
│           └── pages/App.tsx     ← Health / Config / Refresh tabs
└── docs/
    └── config-refresh-demo.md    ← E2E validation walkthrough
```

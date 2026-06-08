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

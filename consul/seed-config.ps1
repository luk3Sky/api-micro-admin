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

# Start all 6 Spring Boot microservices in separate PowerShell windows
$backendRoot = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "Starting Discovery Server (8761)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$backendRoot\discovery-server'; .\mvnw.cmd spring-boot:run"

Start-Sleep -Seconds 10

$services = @('product-service', 'user-service', 'payment-service', 'order-service', 'api-gateway')
foreach ($svc in $services) {
    Write-Host "Starting $svc..." -ForegroundColor Green
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$backendRoot\$svc'; .\mvnw.cmd spring-boot:run"
    Start-Sleep -Seconds 3
}

Write-Host "All services launched! Eureka Dashboard: http://localhost:8761 | API Gateway: http://localhost:8080" -ForegroundColor Yellow

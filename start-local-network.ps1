# AIM Warehouse - Start Local Network Server
# This script starts the application accessible from the local network

Write-Host "🌐 Starting AIM Warehouse on Network (192.168.1.16:8080)" -ForegroundColor Cyan
Write-Host "=" * 60 -ForegroundColor Gray

# Check if running as Administrator for firewall warning
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)

if (-not $isAdmin) {
    Write-Host ""
    Write-Host "⚠️  WARNING: Not running as Administrator" -ForegroundColor Yellow
    Write-Host "   Firewall rules cannot be auto-configured." -ForegroundColor Yellow
    Write-Host "   If you can't access from other devices, run:" -ForegroundColor Yellow
    Write-Host "   .\setup-windows-firewall.ps1" -ForegroundColor Cyan
    Write-Host "   (as Administrator)" -ForegroundColor Yellow
    Write-Host ""
}

# Verify Laravel is ready
Write-Host "📋 Checking Laravel installation..." -ForegroundColor Yellow
if (-not (Test-Path "artisan")) {
    Write-Host "❌ Error: Not in Laravel root directory" -ForegroundColor Red
    Write-Host "   Please run this script from the project root" -ForegroundColor Red
    exit 1
}

# Check if database exists
Write-Host "📋 Checking database..." -ForegroundColor Yellow
if (-not (Test-Path "database\database.sqlite")) {
    Write-Host "⚠️  Database not found. Creating..." -ForegroundColor Yellow
    New-Item -ItemType File -Path "database\database.sqlite" -Force | Out-Null
    Write-Host "✅ Database file created" -ForegroundColor Green
    
    Write-Host "📋 Running migrations..." -ForegroundColor Yellow
    php artisan migrate --force
    
    $seedResponse = Read-Host "Would you like to seed demo data? (y/n)"
    if ($seedResponse -eq "y") {
        php artisan db:seed --force
        Write-Host "✅ Demo data seeded" -ForegroundColor Green
    }
}

# Check .env configuration
Write-Host "📋 Verifying .env configuration..." -ForegroundColor Yellow
$envContent = Get-Content ".env" -Raw
if ($envContent -notmatch "APP_URL=http://192.168.1.16:8080") {
    Write-Host "⚠️  APP_URL not configured for network access" -ForegroundColor Yellow
    Write-Host "   Current .env will be updated" -ForegroundColor Yellow
}

# Clear caches
Write-Host "🧹 Clearing caches..." -ForegroundColor Yellow
php artisan config:clear | Out-Null
php artisan cache:clear | Out-Null
php artisan view:clear | Out-Null

Write-Host "✅ Laravel ready!" -ForegroundColor Green
Write-Host ""

# Display network information
Write-Host "🌐 Network Information:" -ForegroundColor Cyan
Write-Host "   Local IP: 192.168.1.16" -ForegroundColor White
Write-Host "   Port: 8080" -ForegroundColor White
Write-Host "   URL: http://192.168.1.16:8080" -ForegroundColor Green
Write-Host ""

# Check if node_modules exists
if (-not (Test-Path "node_modules")) {
    Write-Host "⚠️  Node modules not found. Installing..." -ForegroundColor Yellow
    npm install
}

Write-Host "🚀 Starting services..." -ForegroundColor Cyan
Write-Host ""

# Create a job to run Laravel server
$laravelJob = Start-Job -ScriptBlock {
    param($projectPath)
    Set-Location $projectPath
    php artisan serve --host=0.0.0.0 --port=8080
} -ArgumentList $PWD.Path

Write-Host "✅ Laravel Server started (0.0.0.0:8080)" -ForegroundColor Green

# Wait a moment for server to start
Start-Sleep -Seconds 2

# Create a job to run queue worker
$queueJob = Start-Job -ScriptBlock {
    param($projectPath)
    Set-Location $projectPath
    php artisan queue:work --tries=3 --timeout=90
} -ArgumentList $PWD.Path

Write-Host "✅ Queue Worker started" -ForegroundColor Green

# Start Vite in the foreground (so we can see HMR output)
Write-Host "✅ Starting Vite Dev Server..." -ForegroundColor Green
Write-Host ""
Write-Host "=" * 60 -ForegroundColor Gray
Write-Host "📱 Access the application from any device on your network:" -ForegroundColor Cyan
Write-Host "   http://192.168.1.16:8080" -ForegroundColor Green -BackgroundColor DarkGray
Write-Host "=" * 60 -ForegroundColor Gray
Write-Host ""
Write-Host "💡 Tips:" -ForegroundColor Yellow
Write-Host "   • Test access: Test-NetConnection -ComputerName 192.168.1.16 -Port 8080" -ForegroundColor Gray
Write-Host "   • View logs: Get-Content storage\logs\laravel.log -Tail 50 -Wait" -ForegroundColor Gray
Write-Host "   • Stop servers: Press Ctrl+C, then run: Get-Job | Stop-Job; Get-Job | Remove-Job" -ForegroundColor Gray
Write-Host ""
Write-Host "🔧 Running Vite Dev Server (HMR enabled)..." -ForegroundColor Yellow
Write-Host "   Press Ctrl+C to stop all services" -ForegroundColor Yellow
Write-Host ""

# Run npm dev (this will block until Ctrl+C)
try {
    npm run dev
} finally {
    # Cleanup jobs when Ctrl+C is pressed
    Write-Host ""
    Write-Host "🛑 Stopping services..." -ForegroundColor Yellow
    
    Stop-Job -Job $laravelJob -ErrorAction SilentlyContinue
    Stop-Job -Job $queueJob -ErrorAction SilentlyContinue
    Remove-Job -Job $laravelJob -ErrorAction SilentlyContinue
    Remove-Job -Job $queueJob -ErrorAction SilentlyContinue
    
    Write-Host "✅ All services stopped" -ForegroundColor Green
}

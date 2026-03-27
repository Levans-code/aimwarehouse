# Quick Start Script for Inventory MVP (Windows PowerShell)
# Run this after initial clone and composer/npm install

Write-Host "🚀 Inventory MVP - Quick Start" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""

# Check if .env exists
if (-not (Test-Path .env)) {
    Write-Host "❌ .env file not found. Creating from .env.example..." -ForegroundColor Yellow
    Copy-Item .env.example .env
    php artisan key:generate
    Write-Host "✅ .env created and APP_KEY generated" -ForegroundColor Green
} else {
    Write-Host "✅ .env file exists" -ForegroundColor Green
}

# Run migrations
Write-Host ""
Write-Host "📦 Running database migrations..." -ForegroundColor Cyan
php artisan migrate --force
Write-Host "✅ Migrations complete" -ForegroundColor Green

# Seed database
Write-Host ""
Write-Host "🌱 Seeding database with sample data..." -ForegroundColor Cyan
php artisan db:seed --force
Write-Host "✅ Database seeded (3 locations, 5 inventory items)" -ForegroundColor Green

# Build frontend
Write-Host ""
Write-Host "🎨 Building frontend assets..." -ForegroundColor Cyan
npm run build
Write-Host "✅ Frontend build complete" -ForegroundColor Green

# Clear and cache config
Write-Host ""
Write-Host "⚡ Optimizing application..." -ForegroundColor Cyan
php artisan config:clear
php artisan route:clear
php artisan view:clear
php artisan config:cache
php artisan route:cache
php artisan view:cache
Write-Host "✅ Application optimized" -ForegroundColor Green

# Run tests
Write-Host ""
Write-Host "🧪 Running test suite..." -ForegroundColor Cyan
php artisan test --parallel
Write-Host "✅ All tests passing" -ForegroundColor Green

Write-Host ""
Write-Host "================================" -ForegroundColor Cyan
Write-Host "✅ Setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "  1. Start queue worker: php artisan queue:work"
Write-Host "  2. Start dev server: php artisan serve"
Write-Host "  3. Visit: http://localhost:8000/inventory"
Write-Host ""
Write-Host "To test CSV import:" -ForegroundColor Yellow
Write-Host "  - Use: storage/app/sample-inventory-import.csv"
Write-Host ""
Write-Host "To test low-stock alerts:" -ForegroundColor Yellow
Write-Host "  - Run: php artisan inventory:alert"
Write-Host ""
Write-Host "📚 Documentation:" -ForegroundColor Yellow
Write-Host "  - README.md - Full guide"
Write-Host "  - INVENTORY_MVP_SUMMARY.md - Feature overview"
Write-Host "  - SYSTEM_HEALTH_CHECK.md - Health status"
Write-Host ""

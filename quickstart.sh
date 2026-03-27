#!/usr/bin/env bash
# Quick Start Script for Inventory MVP
# Run this after initial clone and composer/npm install

set -e

echo "🚀 Inventory MVP - Quick Start"
echo "================================"
echo ""

# Check if .env exists
if [ ! -f .env ]; then
    echo "❌ .env file not found. Creating from .env.example..."
    cp .env.example .env
    php artisan key:generate
    echo "✅ .env created and APP_KEY generated"
else
    echo "✅ .env file exists"
fi

# Run migrations
echo ""
echo "📦 Running database migrations..."
php artisan migrate --force
echo "✅ Migrations complete"

# Seed database
echo ""
echo "🌱 Seeding database with sample data..."
php artisan db:seed --force
echo "✅ Database seeded (3 locations, 5 inventory items)"

# Build frontend
echo ""
echo "🎨 Building frontend assets..."
npm run build
echo "✅ Frontend build complete"

# Clear and cache config
echo ""
echo "⚡ Optimizing application..."
php artisan config:clear
php artisan route:clear
php artisan view:clear
php artisan config:cache
php artisan route:cache
php artisan view:cache
echo "✅ Application optimized"

# Run tests
echo ""
echo "🧪 Running test suite..."
php artisan test --parallel
echo "✅ All tests passing"

echo ""
echo "================================"
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "  1. Start queue worker: php artisan queue:work"
echo "  2. Start dev server: php artisan serve"
echo "  3. Visit: http://localhost:8000/inventory"
echo ""
echo "To test CSV import:"
echo "  - Use: storage/app/sample-inventory-import.csv"
echo ""
echo "To test low-stock alerts:"
echo "  - Run: php artisan inventory:alert"
echo ""
echo "📚 Documentation:"
echo "  - README.md - Full guide"
echo "  - INVENTORY_MVP_SUMMARY.md - Feature overview"
echo "  - SYSTEM_HEALTH_CHECK.md - Health status"
echo ""

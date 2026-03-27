# AIM Warehouse - Inventory Management System

Laravel + Inertia.js + React warehouse management application with full inventory tracking, CSV import/export, low-stock alerts, and scheduled notifications.

## Features

### Inventory Management
- ✅ Full CRUD operations (Create, Read, Update, Delete)
- ✅ Search inventory by SKU or name
- ✅ Filter by category and warehouse location
- ✅ Sortable columns with pagination
- ✅ Low stock level tracking and alerts
- ✅ Real-time status indicators (In Stock, Low Stock, Out of Stock)

### CSV Import/Export
- ✅ Export inventory to CSV
- ✅ Queued CSV import (background processing)
- ✅ Import progress tracking with status updates
- ✅ Per-row error reporting
- ✅ Create or update inventory by SKU

### Alerts & Notifications
- ✅ Low-stock CLI command (`php artisan inventory:alert`)
- ✅ Email notifications for low-stock items
- ✅ Scheduled daily alerts (8:00 AM)
- ✅ Configurable stock thresholds per item

## Quick Start

### Prerequisites
- PHP 8.2+
- Composer
- Node.js 18+
- npm
- SQLite (or MySQL/PostgreSQL)

### Installation

1. Clone the repository and install dependencies:
```bash
composer install
npm install
```

2. Set up environment:
```bash
cp .env.example .env
php artisan key:generate
```

3. Configure database in `.env`:
```env
DB_CONNECTION=sqlite
# or for MySQL:
# DB_CONNECTION=mysql
# DB_HOST=127.0.0.1
# DB_PORT=3306
# DB_DATABASE=aimwarehouse
# DB_USERNAME=root
# DB_PASSWORD=
```

4. Run migrations and seed demo data:
```bash
php artisan migrate
php artisan db:seed
```

This will create:
- 3 warehouse locations (Main Warehouse, East Distribution Center, West Storage Facility)
- 5 sample inventory items (including some with low stock for testing alerts)
- Demo deliveries and purchase orders

**Note:** If you need to reset the database:
```bash
php artisan migrate:fresh --seed
```

5. Build frontend assets:
```bash
npm run build
# or for development with hot reload:
npm run dev:local
```

6. Start the development server:
```bash
php artisan serve
```

Visit http://localhost:8000

### Queue Worker (Required for CSV Imports)

CSV imports run as queued background jobs. Start a queue worker:

```bash
# Set queue driver in .env
QUEUE_CONNECTION=database

# Run migrations (jobs table)
php artisan migrate

# Start worker
php artisan queue:work --tries=3
```

For production, use a process supervisor like Supervisor or systemd.

## Usage

### Inventory Management

**Access the inventory page:** Navigate to `/inventory` after logging in.

**Add new item:**
1. Click "Add New Item" button
2. Fill in required fields (SKU, name, quantity, min stock level, location)
3. Optionally add: description, category, unit price
4. Submit

**Search and filter:**
- Use the search box to find items by SKU or name
- Select a category from the dropdown filter
- Click column headers to sort

**Edit or delete:**
- Click the edit icon to modify an item
- Click the delete icon and confirm to remove an item

### CSV Import/Export

**Export inventory:**
- Click "Export CSV" button on the inventory page
- Downloads a CSV file with all inventory items

**Import inventory:**
1. Prepare a CSV file with headers:
   ```
   sku,name,description,quantity,min_stock_level,location_id,category,unit_price
   ```
2. Click "Import CSV" and select your file
3. Click "Upload" to queue the import
4. Monitor progress in the "Recent Imports" section
5. Check created/updated counts and any errors

**Sample CSV:**

A sample import file is available at `storage/app/sample-inventory-import.csv`:

```csv
sku,name,description,quantity,min_stock_level,location_id,category,unit_price
SKU-001,Widget A,High quality widget,100,20,1,Electronics,15.99
SKU-002,Gadget B,Compact gadget,50,10,1,Tools,29.50
```

Download this file to test the import functionality.

The import will:
- Create new items if SKU doesn't exist
- Update existing items if SKU matches
- Report errors for invalid rows

### Low-Stock Alerts

**Manual check:**
```bash
php artisan inventory:alert --limit=50
```

This prints a table of low-stock items and sends an email if `MAIL_FROM_ADDRESS` is configured.

**Configure email in `.env`:**
```env
MAIL_MAILER=smtp
MAIL_HOST=smtp.mailtrap.io
MAIL_PORT=2525
MAIL_USERNAME=your_username
MAIL_PASSWORD=your_password
MAIL_FROM_ADDRESS=admin@example.com
MAIL_FROM_NAME="AIM Warehouse"
```

**Scheduled alerts:**

Alerts run daily at 8:00 AM via Laravel's scheduler. Add to your crontab:

```bash
* * * * * cd /path/to/aimwarehouse && php artisan schedule:run >> /dev/null 2>&1
```

## Development

### Running Tests

```bash
# Run all tests
php artisan test

# Run specific test file
php artisan test tests/Feature/InventoryImportExportTest.php

# Run with coverage
php artisan test --coverage
```

### TypeScript Type Checking

```bash
npm run types
```

### Code Style

```bash
# PHP (if configured)
./vendor/bin/pint

# JavaScript/TypeScript
npm run lint
```

## Project Structure

```
app/
├── Console/
│   ├── Commands/
│   │   └── InventoryAlert.php       # Low-stock alert command
│   └── Kernel.php                    # Scheduler config
├── Http/
│   └── Controllers/
│       └── InventoryController.php   # Inventory CRUD + import/export
├── Jobs/
│   └── ProcessInventoryImport.php    # Queued CSV import job
├── Models/
│   ├── Import.php                    # Import tracking model
│   ├── Inventory.php                 # Inventory model
│   └── WarehouseLocation.php         # Location model
└── Notifications/
    └── LowStockAlert.php             # Email notification

database/
└── migrations/
    ├── *_create_inventory_table.php
    ├── *_create_warehouse_locations_table.php
    ├── *_add_indexes_to_inventories_table.php
    ├── *_create_jobs_table.php
    └── *_create_imports_table.php

resources/js/
├── pages/
│   └── inventory.tsx                 # Main inventory page
└── components/
    └── inventory/
        ├── add-inventory-modal.tsx   # Add item modal
        └── edit-inventory-modal.tsx  # Edit item modal

tests/
└── Feature/
    ├── InventoryImportExportTest.php
    └── ...
```

## API Reference

### Inventory Endpoints

**List inventory (paginated, searchable)**
```
GET /inventory?q=search&category=Electronics&location_id=1&per_page=15&sort=name&direction=asc
```

**Create inventory item**
```
POST /inventory
Content-Type: application/json

{
  "sku": "SKU-123",
  "name": "Item Name",
  "description": "Optional description",
  "quantity": 100,
  "min_stock_level": 20,
  "location_id": 1,
  "category": "Electronics",
  "unit_price": 49.99
}
```

**Update inventory item**
```
PUT /inventory/{id}
Content-Type: application/json

{
  "sku": "SKU-123",
  "name": "Updated Name",
  "quantity": 150,
  ...
}
```

**Delete inventory item**
```
DELETE /inventory/{id}
```

**Export CSV**
```
GET /inventory-export
```

**Import CSV**
```
POST /inventory-import
Content-Type: multipart/form-data

file: [CSV file]
```

## Configuration

### Environment Variables

```env
# App
APP_NAME="AIM Warehouse"
APP_ENV=local
APP_DEBUG=true
APP_URL=http://localhost

# Database
DB_CONNECTION=sqlite
# DB_CONNECTION=mysql

# Queue (required for imports)
QUEUE_CONNECTION=database

# Mail (required for alerts)
MAIL_MAILER=smtp
MAIL_HOST=smtp.mailtrap.io
MAIL_PORT=2525
MAIL_USERNAME=
MAIL_PASSWORD=
MAIL_FROM_ADDRESS=admin@example.com
MAIL_FROM_NAME="${APP_NAME}"
```

## Deployment

### Production Checklist

1. Set environment to production:
   ```env
   APP_ENV=production
   APP_DEBUG=false
   ```

2. Configure database and run migrations:
   ```bash
   php artisan migrate --force
   ```

3. Build frontend assets:
   ```bash
   npm run build
   ```

4. Configure queue worker with Supervisor:
   ```ini
   [program:aimwarehouse-worker]
   process_name=%(program_name)s_%(process_num)02d
   command=php /path/to/aimwarehouse/artisan queue:work --sleep=3 --tries=3 --max-time=3600
   autostart=true
   autorestart=true
   user=www-data
   numprocs=2
   redirect_stderr=true
   stdout_logfile=/path/to/aimwarehouse/storage/logs/worker.log
   ```

5. Configure Laravel scheduler in crontab:
   ```bash
   * * * * * cd /path/to/aimwarehouse && php artisan schedule:run >> /dev/null 2>&1
   ```

6. Set proper permissions:
   ```bash
   chown -R www-data:www-data storage bootstrap/cache
   chmod -R 775 storage bootstrap/cache
   ```

7. Optimize for production:
   ```bash
   php artisan config:cache
   php artisan route:cache
   php artisan view:cache
   ```

## Troubleshooting

### CSV Import Not Processing

**Problem:** Uploaded CSV shows "pending" status indefinitely.

**Solution:**
1. Ensure queue worker is running: `php artisan queue:work`
2. Check `QUEUE_CONNECTION=database` in `.env`
3. Verify jobs table exists: `php artisan migrate`
4. Check worker logs for errors

### Email Notifications Not Sending

**Problem:** Low-stock alerts don't send email.

**Solution:**
1. Configure mail settings in `.env`
2. Set `MAIL_FROM_ADDRESS`
3. Test with: `php artisan inventory:alert --limit=10`
4. Check `storage/logs/laravel.log` for mail errors

### PowerShell Script Execution Error (Windows)

**Problem:** `npm run dev` fails with "running scripts is disabled"

**Solution:**
Use the Windows helpers:
```bash
npm run dev:win
# or
npm run dev:local
```

Or set execution policy:
```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned -Force
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new features
5. Run the test suite: `php artisan test`
6. Submit a pull request

## License

This project is proprietary software. All rights reserved.

## Support

For issues or questions:
- Check the [DEV_NOTES.md](DEV_NOTES.md) file
- Review [QUEUE_IMPORT_NOTES.md](QUEUE_IMPORT_NOTES.md) for import details
- Open an issue in the repository

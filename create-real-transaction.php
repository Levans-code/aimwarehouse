<?php

require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

use App\Models\Inventory;
use App\Services\InventoryTransactionService;

$service = new InventoryTransactionService();
$inv = Inventory::first();

echo "🎯 Creating Real Transaction\n";
echo "Item: {$inv->sku} - {$inv->name}\n";
echo "Before: {$inv->quantity} units\n";

$service->createIncoming($inv, [
    'quantity' => 100,
    'unit_cost' => 50.00,
    'transaction_date' => now(),
    'reference_number' => 'PO-REAL-001',
    'remarks' => 'Initial stock - System is operational!'
]);

$inv->refresh();

echo "After: {$inv->quantity} units\n";
echo "Transactions: {$inv->transactions()->count()}\n";
echo "✅ Transaction saved successfully!\n";

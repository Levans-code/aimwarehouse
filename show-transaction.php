<?php

require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

use Illuminate\Support\Facades\DB;

$transaction = DB::table('inventory_transactions')->latest()->first();

echo "📊 LATEST TRANSACTION IN DATABASE\n";
echo str_repeat('=', 50) . "\n";
echo "ID: {$transaction->id}\n";
echo "Type: {$transaction->type}\n";
echo "Quantity: {$transaction->quantity}\n";
echo "Unit Cost: ₱" . number_format($transaction->unit_cost, 2) . "\n";
echo "Total Cost: ₱" . number_format($transaction->total_cost, 2) . "\n";
echo "Reference: {$transaction->reference_number}\n";
echo "Remarks: {$transaction->remarks}\n";
echo "Date: {$transaction->transaction_date}\n";
echo str_repeat('=', 50) . "\n";

$count = DB::table('inventory_transactions')->count();
echo "\n✅ Total Transactions: {$count}\n";

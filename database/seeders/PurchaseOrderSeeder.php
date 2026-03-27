<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class PurchaseOrderSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        \App\Models\PurchaseOrder::create([
            'po_number' => 'PO-001',
            'supplier_name' => 'Tech Supplies Inc.',
            'supplier_address' => '100 Supplier Ln, Supply City, USA',
            'status' => 'ordered',
            'expected_delivery_date' => now()->addDays(5),
            'items' => [
                ['sku' => 'SKU-001', 'quantity' => 100, 'unit_price' => 20.00],
                ['sku' => 'SKU-002', 'quantity' => 200, 'unit_price' => 4.50],
            ],
            'total_amount' => 13000.00,
        ]);

        \App\Models\PurchaseOrder::create([
            'po_number' => 'PO-002',
            'supplier_name' => 'Furniture Co.',
            'supplier_address' => '200 Furniture Ave, Chair City, USA',
            'status' => 'pending',
            'expected_delivery_date' => now()->addDays(10),
            'items' => [
                ['sku' => 'SKU-005', 'quantity' => 20, 'unit_price' => 150.00],
            ],
            'total_amount' => 3000.00,
        ]);

        \App\Models\PurchaseOrder::create([
            'po_number' => 'PO-003',
            'supplier_name' => 'Cable Distributors',
            'supplier_address' => '300 Cable St, Wire Town, USA',
            'status' => 'received',
            'expected_delivery_date' => now()->subDays(2),
            'items' => [
                ['sku' => 'SKU-004', 'quantity' => 50, 'unit_price' => 10.00],
            ],
            'total_amount' => 500.00,
        ]);
    }
}

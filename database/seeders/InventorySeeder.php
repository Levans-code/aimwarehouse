<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class InventorySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        \App\Models\Inventory::create([
            'sku' => 'SKU-001',
            'name' => 'Wireless Mouse',
            'description' => 'Ergonomic wireless mouse',
            'quantity' => 150,
            'min_stock_level' => 20,
            'location_id' => 1,
            'category' => 'Electronics',
            'unit_price' => 25.99,
        ]);

        \App\Models\Inventory::create([
            'sku' => 'SKU-002',
            'name' => 'USB Cable',
            'description' => '3ft USB charging cable',
            'quantity' => 300,
            'min_stock_level' => 50,
            'location_id' => 1,
            'category' => 'Accessories',
            'unit_price' => 5.99,
        ]);

        \App\Models\Inventory::create([
            'sku' => 'SKU-003',
            'name' => 'Laptop Stand',
            'description' => 'Adjustable aluminum laptop stand',
            'quantity' => 45,
            'min_stock_level' => 10,
            'location_id' => 2,
            'category' => 'Furniture',
            'unit_price' => 49.99,
        ]);

        \App\Models\Inventory::create([
            'sku' => 'SKU-004',
            'name' => 'HDMI Cable',
            'description' => '6ft HDMI cable',
            'quantity' => 8,
            'min_stock_level' => 15,
            'location_id' => 1,
            'category' => 'Electronics',
            'unit_price' => 12.99,
        ]);

        \App\Models\Inventory::create([
            'sku' => 'SKU-005',
            'name' => 'Office Chair',
            'description' => 'Ergonomic office chair',
            'quantity' => 25,
            'min_stock_level' => 5,
            'location_id' => 3,
            'category' => 'Furniture',
            'unit_price' => 199.99,
        ]);
    }
}

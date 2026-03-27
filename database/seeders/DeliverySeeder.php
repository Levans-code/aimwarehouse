<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DeliverySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        \App\Models\Delivery::create([
            'order_number' => 'ORD-001',
            'status' => 'pending',
            'delivery_date' => now()->addDays(2),
            'customer_name' => 'John Doe',
            'customer_address' => '123 Main St, Anytown, USA',
            'latitude' => 40.7128,
            'longitude' => -74.0060,
            'items' => [
                ['sku' => 'SKU-001', 'quantity' => 5],
                ['sku' => 'SKU-002', 'quantity' => 10],
            ],
        ]);

        \App\Models\Delivery::create([
            'order_number' => 'ORD-002',
            'status' => 'in_transit',
            'delivery_date' => now()->addDays(1),
            'customer_name' => 'Jane Smith',
            'customer_address' => '456 Oak Ave, Somewhere, USA',
            'latitude' => 40.7589,
            'longitude' => -73.9851,
            'items' => [
                ['sku' => 'SKU-003', 'quantity' => 2],
            ],
        ]);

        \App\Models\Delivery::create([
            'order_number' => 'ORD-003',
            'status' => 'delivered',
            'delivery_date' => now()->subDays(1),
            'customer_name' => 'Bob Johnson',
            'customer_address' => '789 Pine Rd, Elsewhere, USA',
            'latitude' => 40.7505,
            'longitude' => -73.9934,
            'items' => [
                ['sku' => 'SKU-004', 'quantity' => 1],
                ['sku' => 'SKU-005', 'quantity' => 1],
            ],
        ]);
    }
}

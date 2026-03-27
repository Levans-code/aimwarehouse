<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class WarehouseLocationSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        \App\Models\WarehouseLocation::create([
            'name' => 'Main Warehouse',
            'address' => '123 Industrial Ave, City, State 12345',
            'latitude' => 40.7128,
            'longitude' => -74.0060,
        ]);

        \App\Models\WarehouseLocation::create([
            'name' => 'East Distribution Center',
            'address' => '456 Commerce Blvd, East City, State 67890',
            'latitude' => 40.7589,
            'longitude' => -73.9851,
        ]);

        \App\Models\WarehouseLocation::create([
            'name' => 'West Storage Facility',
            'address' => '789 Logistics Rd, West City, State 54321',
            'latitude' => 40.7505,
            'longitude' => -73.9934,
        ]);
    }
}

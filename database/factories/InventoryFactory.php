<?php

namespace Database\Factories;

use App\Models\Inventory;
use App\Models\WarehouseLocation;
use Illuminate\Database\Eloquent\Factories\Factory;

class InventoryFactory extends Factory
{
    protected $model = Inventory::class;

    public function definition(): array
    {
        $quantity = fake()->numberBetween(0, 200);
        $minStock = fake()->numberBetween(10, 50);
        
        return [
            'sku' => 'SKU-' . fake()->unique()->numerify('######'),
            'name' => fake()->words(3, true),
            'description' => fake()->sentence(),
            'quantity' => $quantity,
            'min_stock_level' => $minStock,
            'location_id' => WarehouseLocation::factory(),
            'category' => fake()->randomElement(['Electronics', 'Tools', 'Supplies', 'Equipment', 'Parts']),
            'unit_price' => fake()->randomFloat(2, 5, 500),
        ];
    }

    public function lowStock(): static
    {
        return $this->state(fn (array $attributes) => [
            'quantity' => fake()->numberBetween(0, 9),
            'min_stock_level' => fake()->numberBetween(10, 20),
        ]);
    }

    public function outOfStock(): static
    {
        return $this->state(fn (array $attributes) => [
            'quantity' => 0,
            'min_stock_level' => fake()->numberBetween(10, 20),
        ]);
    }

    public function inStock(): static
    {
        return $this->state(fn (array $attributes) => [
            'quantity' => fake()->numberBetween(50, 200),
            'min_stock_level' => fake()->numberBetween(10, 30),
        ]);
    }
}

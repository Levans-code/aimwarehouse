<?php

namespace Database\Factories;

use App\Models\Import;
use Illuminate\Database\Eloquent\Factories\Factory;

class ImportFactory extends Factory
{
    protected $model = Import::class;

    public function definition(): array
    {
        $status = fake()->randomElement(['pending', 'processing', 'completed', 'failed']);
        
        return [
            'path' => 'imports/' . fake()->uuid() . '.csv',
            'original_name' => fake()->words(2, true) . '_import.csv',
            'created_by' => null,
            'status' => $status,
            'created_count' => $status === 'completed' ? fake()->numberBetween(0, 100) : 0,
            'updated_count' => $status === 'completed' ? fake()->numberBetween(0, 50) : 0,
            'error_count' => $status === 'failed' ? fake()->numberBetween(1, 10) : 0,
            'errors' => $status === 'failed' ? [
                ['row' => fake()->numberBetween(1, 100), 'error' => fake()->sentence()],
            ] : null,
            'processed_at' => in_array($status, ['completed', 'failed']) ? now() : null,
        ];
    }

    public function pending(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'pending',
            'created_count' => 0,
            'updated_count' => 0,
            'error_count' => 0,
            'errors' => null,
            'processed_at' => null,
        ]);
    }

    public function processing(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'processing',
            'created_count' => 0,
            'updated_count' => 0,
            'error_count' => 0,
            'errors' => null,
            'processed_at' => null,
        ]);
    }

    public function completed(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'completed',
            'created_count' => fake()->numberBetween(1, 100),
            'updated_count' => fake()->numberBetween(0, 50),
            'error_count' => 0,
            'errors' => null,
            'processed_at' => now(),
        ]);
    }

    public function failed(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'failed',
            'created_count' => 0,
            'updated_count' => 0,
            'error_count' => fake()->numberBetween(1, 10),
            'errors' => [
                ['row' => fake()->numberBetween(1, 100), 'error' => fake()->sentence()],
                ['row' => fake()->numberBetween(1, 100), 'error' => fake()->sentence()],
            ],
            'processed_at' => now(),
        ]);
    }
}

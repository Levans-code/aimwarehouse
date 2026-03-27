<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use App\Console\Commands\InventoryAlert;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        // Register console commands when running in the console
        if ($this->app->runningInConsole()) {
            $this->commands([
                InventoryAlert::class,
            ]);
        }
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        //
    }
}

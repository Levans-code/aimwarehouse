<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Inventory;
use Illuminate\Support\Facades\Notification;
use App\Notifications\LowStockAlert;
use Illuminate\Support\Facades\Config;

class InventoryAlert extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'inventory:alert {--limit=50}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'List low-stock inventory items (quantity <= min_stock_level)';

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $limit = (int) $this->option('limit');

        $items = Inventory::with('location')->lowStock()->orderBy('quantity', 'asc')->limit($limit)->get();

        if ($items->isEmpty()) {
            $this->info('No low-stock items found.');
            return 0;
        }

        $this->table(
            ['ID', 'SKU', 'Name', 'Quantity', 'Min Level', 'Location'],
            $items->map(function ($it) {
                return [
                    $it->id,
                    $it->sku,
                    $it->name,
                    $it->quantity,
                    $it->min_stock_level,
                    optional($it->location)->name,
                ];
            })->toArray()
        );

        // Send notification to configured admin email if present
        $adminEmail = Config::get('mail.from.address');
        if ($adminEmail && $items->isNotEmpty()) {
            try {
                Notification::route('mail', $adminEmail)->notify(new LowStockAlert($items));
                $this->info("Notification sent to {$adminEmail}");
            } catch (\Throwable $e) {
                $this->error('Failed to send notification: ' . $e->getMessage());
            }
        } elseif (! $adminEmail) {
            $this->info('No admin email configured (MAIL_FROM_ADDRESS); skipping email notification.');
        }

        return 0;
    }
}

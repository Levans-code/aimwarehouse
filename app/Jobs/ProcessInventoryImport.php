<?php

namespace App\Jobs;

use Illuminate\Bus\Queueable;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use App\Models\Inventory;
use App\Models\Import as ImportRecord;
use App\Notifications\LowStockAlert;
use Illuminate\Support\Facades\Notification;

class ProcessInventoryImport implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    protected $path;
    protected $importId;
    protected $notifyEmail;

    public function __construct(string $path, ?int $importId = null, ?string $notifyEmail = null)
    {
        $this->path = $path;
        $this->importId = $importId;
        $this->notifyEmail = $notifyEmail;
    }

    public function handle(): void
    {
        Log::info('Starting import job', ['import_id' => $this->importId, 'path' => $this->path]);

        $full = Storage::path($this->path);
        if (! file_exists($full)) {
            Log::error('Import file not found', ['path' => $this->path]);
            if ($this->importId) {
                try {
                    $rec = ImportRecord::find($this->importId);
                    if ($rec) {
                        $rec->status = 'failed';
                        $rec->error_count = 1;
                        $rec->errors = [['row' => 0, 'error' => 'File not found: ' . $this->path]];
                        $rec->processed_at = now();
                        $rec->save();
                    }
                } catch (\Throwable $e) {
                    Log::error('Failed to update import record', ['error' => $e->getMessage()]);
                }
            }

            return;
        }

        $importRec = null;
        if ($this->importId) {
            $importRec = ImportRecord::find($this->importId);
            if ($importRec) {
                $importRec->status = 'processing';
                $importRec->save();
            }
        }

        $rows = array_map('str_getcsv', file($full));
        $header = array_shift($rows);
        $normalized = array_map(fn($h) => Str::lower(trim($h)), $header);

        $expected = ['sku', 'name', 'description', 'quantity', 'min_stock_level', 'location_id', 'category', 'unit_price'];
        $map = [];
        foreach ($expected as $col) {
            $i = array_search($col, $normalized);
            $map[$col] = $i !== false ? $i : null;
        }

    $created = 0;
    $updated = 0;
    $errors = [];

        foreach ($rows as $index => $row) {
            try {
                if (! isset($row[$map['sku']])) {
                    $errors[] = ['row' => $index + 2, 'error' => 'missing_sku'];
                    continue;
                }

                $data = [
                    'sku' => $row[$map['sku']] ?? null,
                    'name' => $row[$map['name']] ?? null,
                    'description' => $row[$map['description']] ?? null,
                    'quantity' => isset($map['quantity']) ? intval($row[$map['quantity']]) : 0,
                    'min_stock_level' => isset($map['min_stock_level']) ? intval($row[$map['min_stock_level']]) : 0,
                    'location_id' => isset($map['location_id']) ? intval($row[$map['location_id']]) : null,
                    'category' => $row[$map['category']] ?? null,
                    'unit_price' => isset($map['unit_price']) ? floatval($row[$map['unit_price']]) : null,
                ];

                if (! $data['sku'] || ! $data['name']) {
                    $errors[] = ['row' => $index + 2, 'error' => 'missing_required_fields'];
                    continue;
                }

                $item = Inventory::where('sku', $data['sku'])->first();
                if ($item) {
                    $item->update($data);
                    $updated++;
                } else {
                    Inventory::create($data);
                    $created++;
                }
            } catch (\Throwable $e) {
                $errors[] = ['row' => $index + 2, 'error' => $e->getMessage()];
            }
        }

        // Update import record with results
        if ($importRec) {
            $importRec->created_count = $created;
            $importRec->updated_count = $updated;
            $importRec->error_count = count($errors);
            $importRec->errors = $errors ?: null;
            $importRec->processed_at = now();
            
            // Set status based on results
            $totalRows = count($rows);
            if ($totalRows === 0) {
                $importRec->status = 'failed';
            } elseif (count($errors) === $totalRows) {
                $importRec->status = 'failed';
            } else {
                $importRec->status = 'completed';
            }
            
            $importRec->save();
            
            Log::info('Import job completed', [
                'import_id' => $this->importId,
                'created' => $created,
                'updated' => $updated,
                'errors' => count($errors),
                'total_rows' => $totalRows,
                'status' => $importRec->status
            ]);
        }

        // Optionally notify admin when done with summary
        if ($this->notifyEmail) {
            $summaryItems = Inventory::lowStock()->limit(20)->get();
            if ($summaryItems->isNotEmpty()) {
                Notification::route('mail', $this->notifyEmail)->notify(new LowStockAlert($summaryItems));
            }
        }
    }
}

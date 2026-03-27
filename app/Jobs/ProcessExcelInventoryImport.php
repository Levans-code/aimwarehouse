<?php

namespace App\Jobs;

use App\Models\Inventory;
use App\Models\InventoryTransaction;
use App\Models\InventoryService;
use App\Models\WarehouseLocation;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Carbon;
use PhpOffice\PhpSpreadsheet\IOFactory;

class ProcessExcelInventoryImport implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public $timeout = 900; // 15 minutes

    public function __construct(
        public string $filePath,
        public int $importId
    ) {}

    public function handle(): void
    {
        try {
            Log::info("Starting Excel inventory import", [
                'import_id' => $this->importId,
                'file' => $this->filePath,
            ]);

            $import = \App\Models\Import::find($this->importId);
            if (!$import) {
                throw new \Exception("Import record not found");
            }

            $import->update(['status' => 'processing']);

            // Load Excel file
            $reader = IOFactory::createReader('Xls');
            $reader->setReadDataOnly(true);
            $spreadsheet = $reader->load($this->filePath);

            $stats = [
                'master_file' => 0,
                'incoming' => 0,
                'outgoing' => 0,
                'returned' => 0,
                'warranty' => 0,
                'services' => 0,
                'errors' => [],
            ];

            // Import MASTER FILE first (creates inventory records)
            $stats['master_file'] = $this->importMasterFile($spreadsheet);

            // Import transaction sheets
            $stats['incoming'] = $this->importIncoming($spreadsheet);
            $stats['outgoing'] = $this->importOutgoing($spreadsheet);
            $stats['returned'] = $this->importReturned($spreadsheet);
            $stats['warranty'] = $this->importWarranty($spreadsheet);
            $stats['services'] = $this->importServices($spreadsheet);

            // Update all inventory calculated fields
            $this->recalculateAllInventory();

            $import->update([
                'status' => 'completed',
                'rows_imported' => array_sum(array_filter($stats, 'is_int')),
                'completed_at' => now(),
            ]);

            Log::info("Excel inventory import completed", [
                'import_id' => $this->importId,
                'stats' => $stats,
            ]);

        } catch (\Exception $e) {
            Log::error("Excel inventory import failed", [
                'import_id' => $this->importId,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            if (isset($import)) {
                $import->update([
                    'status' => 'failed',
                    'errors' => [['row' => 0, 'error' => $e->getMessage()]],
                ]);
            }
        }
    }

    private function importMasterFile($spreadsheet): int
    {
        $worksheet = $spreadsheet->getSheetByName('MASTER FILE');
        if (!$worksheet) {
            Log::warning("MASTER FILE sheet not found");
            return 0;
        }

        $imported = 0;
        $highestRow = $worksheet->getHighestRow();

        for ($row = 2; $row <= $highestRow; $row++) {
            try {
                $sku = trim($worksheet->getCell("A{$row}")->getValue());
                if (empty($sku)) continue;

                // Get calculated value for ending balance (column P)
                $endingBalance = $worksheet->getCell("P{$row}")->getCalculatedValue();
                if (!is_numeric($endingBalance)) {
                    $endingBalance = $worksheet->getCell("J{$row}")->getValue(); // Fallback to beginning balance
                }

                $locationName = trim($worksheet->getCell("I{$row}")->getValue() ?: 'WAREHOUSE');
                $location = WarehouseLocation::firstOrCreate(
                    ['name' => $locationName],
                    ['capacity' => 10000, 'is_active' => true]
                );

                Inventory::updateOrCreate(
                    ['sku' => $sku],
                    [
                        'name' => $worksheet->getCell("B{$row}")->getValue(),
                        'category' => $worksheet->getCell("F{$row}")->getValue(),
                        'classification' => $worksheet->getCell("E{$row}")->getValue(),
                        'vendor' => $worksheet->getCell("G{$row}")->getValue(),
                        'unit' => $worksheet->getCell("H{$row}")->getValue(),
                        'beginning_balance' => (int) ($worksheet->getCell("J{$row}")->getValue() ?? 0),
                        'quantity' => (int) $endingBalance,
                        'unit_price' => (float) ($worksheet->getCell("R{$row}")->getValue() ?? 0),
                        'location_id' => $location->id,
                        'batch_serial_lot' => $worksheet->getCell("C{$row}")->getValue(),
                        'status' => $worksheet->getCell("V{$row}")->getValue(),
                        'po_number' => $worksheet->getCell("Z{$row}")->getValue(),
                        'notes' => $worksheet->getCell("Y{$row}")->getValue(),
                        'remarks' => $worksheet->getCell("AA{$row}")->getValue(),
                        'min_stock_level' => 5, // Default threshold
                    ]
                );

                $imported++;
            } catch (\Exception $e) {
                Log::warning("Failed to import master file row {$row}", [
                    'error' => $e->getMessage(),
                ]);
            }
        }

        return $imported;
    }

    private function importIncoming($spreadsheet): int
    {
        $worksheet = $spreadsheet->getSheetByName('INCOMING');
        if (!$worksheet) return 0;

        $imported = 0;
        $highestRow = $worksheet->getHighestRow();

        for ($row = 2; $row <= $highestRow; $row++) {
            try {
                $sku = trim($worksheet->getCell("B{$row}")->getValue());
                $quantity = (int) ($worksheet->getCell("H{$row}")->getValue() ?? 0);
                
                if (empty($sku) || $quantity <= 0) continue;

                $inventory = Inventory::where('sku', $sku)->first();
                if (!$inventory) continue; // Skip if inventory doesn't exist

                // Parse Excel date serial number
                $dateReceived = $worksheet->getCell("O{$row}")->getValue();
                $transactionDate = is_numeric($dateReceived) 
                    ? \PhpOffice\PhpSpreadsheet\Shared\Date::excelToDateTimeObject($dateReceived)
                    : now();

                InventoryTransaction::create([
                    'type' => InventoryTransaction::TYPE_INCOMING,
                    'inventory_id' => $inventory->id,
                    'quantity' => $quantity,
                    'unit_cost' => (float) ($worksheet->getCell("M{$row}")->getValue() ?? 0),
                    'total_cost' => (float) ($worksheet->getCell("M{$row}")->getValue() ?? 0) * $quantity,
                    'transaction_date' => $transactionDate,
                    'reference_number' => $worksheet->getCell("D{$row}")->getValue(), // AIM PO
                    'received_by' => $worksheet->getCell("P{$row}")->getValue(),
                    'verified_by' => $worksheet->getCell("Q{$row}")->getValue(),
                    'dr_number' => $worksheet->getCell("R{$row}")->getValue(),
                    'invoice_number' => $worksheet->getCell("S{$row}")->getValue(),
                    'odoo_reference' => $worksheet->getCell("J{$row}")->getValue(),
                    'customer' => $worksheet->getCell("T{$row}")->getValue(),
                    'machine_details' => $worksheet->getCell("V{$row}")->getValue(),
                    'remarks' => $worksheet->getCell("E{$row}")->getValue(), // PR #
                ]);

                $imported++;
            } catch (\Exception $e) {
                Log::warning("Failed to import incoming row {$row}", [
                    'error' => $e->getMessage(),
                ]);
            }
        }

        return $imported;
    }

    private function importOutgoing($spreadsheet): int
    {
        $worksheet = $spreadsheet->getSheetByName('OUTGOING');
        if (!$worksheet) return 0;

        $imported = 0;
        $highestRow = $worksheet->getHighestRow();

        for ($row = 2; $row <= $highestRow; $row++) {
            try {
                $sku = trim($worksheet->getCell("B{$row}")->getValue());
                $quantity = (int) ($worksheet->getCell("H{$row}")->getValue() ?? 0);
                
                if (empty($sku) || $quantity <= 0) continue;

                $inventory = Inventory::where('sku', $sku)->first();
                if (!$inventory) continue;

                $dateReceived = $worksheet->getCell("O{$row}")->getValue();
                $transactionDate = is_numeric($dateReceived)
                    ? \PhpOffice\PhpSpreadsheet\Shared\Date::excelToDateTimeObject($dateReceived)
                    : now();

                InventoryTransaction::create([
                    'type' => InventoryTransaction::TYPE_OUTGOING,
                    'inventory_id' => $inventory->id,
                    'quantity' => $quantity,
                    'unit_cost' => (float) ($worksheet->getCell("M{$row}")->getValue() ?? 0),
                    'total_cost' => (float) ($worksheet->getCell("M{$row}")->getValue() ?? 0) * $quantity,
                    'transaction_date' => $transactionDate,
                    'reference_number' => $worksheet->getCell("D{$row}")->getValue(),
                    'customer' => $worksheet->getCell("T{$row}")->getValue(),
                    'requested_by' => $worksheet->getCell("X{$row}")->getValue(),
                    'dr_number' => $worksheet->getCell("R{$row}")->getValue(),
                    'invoice_number' => $worksheet->getCell("S{$row}")->getValue(),
                    'odoo_reference' => $worksheet->getCell("J{$row}")->getValue(),
                    'machine_details' => $worksheet->getCell("V{$row}")->getValue(),
                    'remarks' => $worksheet->getCell("E{$row}")->getValue(),
                ]);

                $imported++;
            } catch (\Exception $e) {
                Log::warning("Failed to import outgoing row {$row}", [
                    'error' => $e->getMessage(),
                ]);
            }
        }

        return $imported;
    }

    private function importReturned($spreadsheet): int
    {
        $worksheet = $spreadsheet->getSheetByName('RETURNED');
        if (!$worksheet) return 0;

        $imported = 0;
        $highestRow = $worksheet->getHighestRow();

        for ($row = 2; $row <= $highestRow; $row++) {
            try {
                $sku = trim($worksheet->getCell("C{$row}")->getValue());
                $quantity = (int) ($worksheet->getCell("E{$row}")->getValue() ?? 0);
                
                if (empty($sku) || $quantity <= 0) continue;

                $inventory = Inventory::where('sku', $sku)->first();
                if (!$inventory) continue;

                $dateRequest = $worksheet->getCell("K{$row}")->getValue();
                $dateReturned = $worksheet->getCell("L{$row}")->getValue();
                
                $transactionDate = is_numeric($dateRequest)
                    ? \PhpOffice\PhpSpreadsheet\Shared\Date::excelToDateTimeObject($dateRequest)
                    : now();
                    
                $returnedDate = is_numeric($dateReturned)
                    ? \PhpOffice\PhpSpreadsheet\Shared\Date::excelToDateTimeObject($dateReturned)
                    : now();

                $ageingDays = Carbon::parse($transactionDate)->diffInDays(Carbon::parse($returnedDate));

                InventoryTransaction::create([
                    'type' => InventoryTransaction::TYPE_RETURNED,
                    'inventory_id' => $inventory->id,
                    'quantity' => $quantity,
                    'transaction_date' => $transactionDate,
                    'returned_date' => $returnedDate,
                    'ageing_days' => $ageingDays,
                    'reference_number' => $worksheet->getCell("B{$row}")->getValue(),
                    'customer' => $worksheet->getCell("I{$row}")->getValue(),
                    'location' => $worksheet->getCell("J{$row}")->getValue(),
                    'requested_by' => $worksheet->getCell("M{$row}")->getValue(),
                    'received_by' => $worksheet->getCell("S{$row}")->getValue(),
                    'odoo_reference' => $worksheet->getCell("Q{$row}")->getValue(),
                    'purpose' => $worksheet->getCell("N{$row}")->getValue(),
                    'remarks' => $worksheet->getCell("P{$row}")->getValue(),
                ]);

                $imported++;
            } catch (\Exception $e) {
                Log::warning("Failed to import returned row {$row}", [
                    'error' => $e->getMessage(),
                ]);
            }
        }

        return $imported;
    }

    private function importWarranty($spreadsheet): int
    {
        $worksheet = $spreadsheet->getSheetByName('WARRANTY PARTS');
        if (!$worksheet) return 0;

        $imported = 0;
        $highestRow = $worksheet->getHighestRow();

        for ($row = 2; $row <= $highestRow; $row++) {
            try {
                $sku = trim($worksheet->getCell("B{$row}")->getValue());
                $quantityIn = (int) ($worksheet->getCell("N{$row}")->getValue() ?? 0);
                
                if (empty($sku) || $quantityIn <= 0) continue;

                $inventory = Inventory::where('sku', $sku)->first();
                if (!$inventory) continue;

                $dateReceived = $worksheet->getCell("H{$row}")->getValue();
                $transactionDate = is_numeric($dateReceived)
                    ? \PhpOffice\PhpSpreadsheet\Shared\Date::excelToDateTimeObject($dateReceived)
                    : now();

                InventoryTransaction::create([
                    'type' => InventoryTransaction::TYPE_WARRANTY,
                    'inventory_id' => $inventory->id,
                    'quantity' => $quantityIn,
                    'transaction_date' => $transactionDate,
                    'reference_number' => $worksheet->getCell("J{$row}")->getValue(),
                    'requested_by' => $worksheet->getCell("I{$row}")->getValue(),
                    'received_by' => $worksheet->getCell("U{$row}")->getValue(),
                    'transmittal_number' => $worksheet->getCell("S{$row}")->getValue(),
                    'purpose' => $worksheet->getCell("T{$row}")->getValue(),
                    'odoo_reference' => $worksheet->getCell("M{$row}")->getValue(),
                    'remarks' => $worksheet->getCell("L{$row}")->getValue(),
                ]);

                $imported++;
            } catch (\Exception $e) {
                Log::warning("Failed to import warranty row {$row}", [
                    'error' => $e->getMessage(),
                ]);
            }
        }

        return $imported;
    }

    private function importServices($spreadsheet): int
    {
        $worksheet = $spreadsheet->getSheetByName('SERVICES');
        if (!$worksheet) return 0;

        $imported = 0;
        $highestRow = $worksheet->getHighestRow();

        for ($row = 2; $row <= $highestRow; $row++) {
            try {
                $description = trim($worksheet->getCell("B{$row}")->getValue());
                $customer = trim($worksheet->getCell("G{$row}")->getValue());
                
                if (empty($description) || empty($customer)) continue;

                $poDate = $worksheet->getCell("J{$row}")->getValue();
                $invoiceDate = $worksheet->getCell("M{$row}")->getValue();
                $deliveryDate = $worksheet->getCell("Q{$row}")->getValue();
                
                $customerPoDate = is_numeric($poDate)
                    ? \PhpOffice\PhpSpreadsheet\Shared\Date::excelToDateTimeObject($poDate)
                    : null;
                    
                $invoiceDateParsed = is_numeric($invoiceDate)
                    ? \PhpOffice\PhpSpreadsheet\Shared\Date::excelToDateTimeObject($invoiceDate)
                    : null;
                    
                $deliveryDateParsed = is_numeric($deliveryDate)
                    ? \PhpOffice\PhpSpreadsheet\Shared\Date::excelToDateTimeObject($deliveryDate)
                    : null;

                $amountWithVat = (float) ($worksheet->getCell("P{$row}")->getValue() ?? 0);

                InventoryService::create([
                    'description' => $description,
                    'quantity' => (int) ($worksheet->getCell("C{$row}")->getValue() ?? 1),
                    'classification' => $worksheet->getCell("D{$row}")->getValue() ?? 'SERVICES',
                    'category' => $worksheet->getCell("E{$row}")->getValue() ?? 'SERVICES',
                    'uom' => $worksheet->getCell("F{$row}")->getValue() ?? 'LOT/S',
                    'customer' => $customer,
                    'location' => $worksheet->getCell("H{$row}")->getValue(),
                    'customer_po_number' => $worksheet->getCell("I{$row}")->getValue(),
                    'customer_po_date' => $customerPoDate,
                    'dr_number' => $worksheet->getCell("K{$row}")->getValue(),
                    'si_number' => $worksheet->getCell("L{$row}")->getValue(),
                    'invoice_date' => $invoiceDateParsed,
                    'amount_with_vat' => $amountWithVat,
                    'delivery_date' => $deliveryDateParsed,
                    'driver' => $worksheet->getCell("S{$row}")->getValue(),
                    'remarks' => $worksheet->getCell("T{$row}")->getValue(),
                ]);

                $imported++;
            } catch (\Exception $e) {
                Log::warning("Failed to import service row {$row}", [
                    'error' => $e->getMessage(),
                ]);
            }
        }

        return $imported;
    }

    private function recalculateAllInventory(): void
    {
        Inventory::chunk(100, function ($inventories) {
            foreach ($inventories as $inventory) {
                $inventory->updateCalculatedFields();
            }
        });
    }
}

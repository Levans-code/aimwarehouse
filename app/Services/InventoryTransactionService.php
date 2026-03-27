<?php

namespace App\Services;

use App\Models\Inventory;
use App\Models\InventoryTransaction;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class InventoryTransactionService
{
    /**
     * Create an incoming transaction (receipt from supplier)
     */
    public function createIncoming(Inventory $inventory, array $data): InventoryTransaction
    {
        return DB::transaction(function () use ($inventory, $data) {
            $transaction = $inventory->transactions()->create([
                'type' => InventoryTransaction::TYPE_INCOMING,
                'quantity' => $data['quantity'],
                'unit_cost' => $data['unit_cost'] ?? $inventory->unit_price,
                'total_cost' => ($data['unit_cost'] ?? $inventory->unit_price) * $data['quantity'],
                'transaction_date' => $data['transaction_date'] ?? now(),
                'reference_number' => $data['reference_number'] ?? null,
                'received_by' => $data['received_by'] ?? null,
                'verified_by' => $data['verified_by'] ?? null,
                'dr_number' => $data['dr_number'] ?? null,
                'invoice_number' => $data['invoice_number'] ?? null,
                'odoo_reference' => $data['odoo_reference'] ?? null,
                'remarks' => $data['remarks'] ?? null,
            ]);

            // Update inventory calculated fields
            $inventory->updateCalculatedFields();

            Log::info("Incoming transaction created", [
                'inventory_id' => $inventory->id,
                'sku' => $inventory->sku,
                'quantity' => $data['quantity'],
                'new_total' => $inventory->quantity,
            ]);

            return $transaction;
        });
    }

    /**
     * Create an outgoing transaction (shipment to customer)
     */
    public function createOutgoing(Inventory $inventory, array $data): InventoryTransaction
    {
        return DB::transaction(function () use ($inventory, $data) {
            // Check if sufficient stock
            $currentStock = $inventory->calculateEndingBalance();
            if ($currentStock < $data['quantity']) {
                throw new \Exception("Insufficient stock. Current: {$currentStock}, Requested: {$data['quantity']}");
            }

            $transaction = $inventory->transactions()->create([
                'type' => InventoryTransaction::TYPE_OUTGOING,
                'quantity' => $data['quantity'],
                'unit_cost' => $data['unit_cost'] ?? $inventory->unit_price,
                'total_cost' => ($data['unit_cost'] ?? $inventory->unit_price) * $data['quantity'],
                'transaction_date' => $data['transaction_date'] ?? now(),
                'reference_number' => $data['reference_number'] ?? null,
                'customer' => $data['customer'] ?? null,
                'location' => $data['location'] ?? null,
                'serial_number' => $data['serial_number'] ?? null,
                'po_number' => $data['po_number'] ?? null,
                'requested_by' => $data['requested_by'] ?? null,
                'dr_number' => $data['dr_number'] ?? null,
                'invoice_number' => $data['invoice_number'] ?? null,
                'odoo_reference' => $data['odoo_reference'] ?? null,
                'remarks' => $data['remarks'] ?? null,
            ]);

            // Update inventory calculated fields
            $inventory->updateCalculatedFields();

            Log::info("Outgoing transaction created", [
                'inventory_id' => $inventory->id,
                'sku' => $inventory->sku,
                'quantity' => $data['quantity'],
                'customer' => $data['customer'] ?? 'N/A',
                'new_total' => $inventory->quantity,
            ]);

            return $transaction;
        });
    }

    /**
     * Create a return transaction (customer returning item)
     */
    public function createReturned(Inventory $inventory, array $data): InventoryTransaction
    {
        return DB::transaction(function () use ($inventory, $data) {
            $transactionDate = $data['transaction_date'] ?? now();
            $returnedDate = $data['returned_date'] ?? now();
            
            // Calculate ageing days
            $ageingDays = \Carbon\Carbon::parse($transactionDate)->diffInDays(\Carbon\Carbon::parse($returnedDate));

            $transaction = $inventory->transactions()->create([
                'type' => InventoryTransaction::TYPE_RETURNED,
                'quantity' => $data['quantity'],
                'unit_cost' => $data['unit_cost'] ?? $inventory->unit_price,
                'total_cost' => ($data['unit_cost'] ?? $inventory->unit_price) * $data['quantity'],
                'transaction_date' => $transactionDate,
                'returned_date' => $returnedDate,
                'ageing_days' => $ageingDays,
                'reference_number' => $data['reference_number'] ?? null,
                'customer' => $data['customer'] ?? null,
                'location' => $data['location'] ?? null,
                'serial_number' => $data['serial_number'] ?? null,
                'transmittal_number' => $data['transmittal_number'] ?? null,
                'requested_by' => $data['requested_by'] ?? null,
                'received_by' => $data['received_by'] ?? null,
                'odoo_reference' => $data['odoo_reference'] ?? null,
                'purpose' => $data['purpose'] ?? null,
                'remarks' => $data['remarks'] ?? null,
            ]);

            // Update inventory calculated fields
            $inventory->updateCalculatedFields();

            Log::info("Return transaction created", [
                'inventory_id' => $inventory->id,
                'sku' => $inventory->sku,
                'quantity' => $data['quantity'],
                'ageing_days' => $ageingDays,
                'new_total' => $inventory->quantity,
            ]);

            return $transaction;
        });
    }

    /**
     * Create a warranty transaction
     */
    public function createWarranty(Inventory $inventory, array $data): InventoryTransaction
    {
        return DB::transaction(function () use ($inventory, $data) {
            $transaction = $inventory->transactions()->create([
                'type' => InventoryTransaction::TYPE_WARRANTY,
                'quantity' => $data['quantity'],
                'unit_cost' => $data['unit_cost'] ?? $inventory->unit_price,
                'total_cost' => ($data['unit_cost'] ?? $inventory->unit_price) * $data['quantity'],
                'transaction_date' => $data['transaction_date'] ?? now(),
                'reference_number' => $data['reference_number'] ?? null,
                'customer' => $data['customer'] ?? null,
                'location' => $data['location'] ?? null,
                'batch_number' => $data['batch_number'] ?? null,
                'expiration_date' => $data['expiration_date'] ?? null,
                'received_by' => $data['received_by'] ?? null,
                'odoo_reference' => $data['odoo_reference'] ?? null,
                'remarks' => $data['remarks'] ?? null,
            ]);

            // Update inventory calculated fields
            $inventory->updateCalculatedFields();

            Log::info("Warranty transaction created", [
                'inventory_id' => $inventory->id,
                'sku' => $inventory->sku,
                'quantity' => $data['quantity'],
                'new_total' => $inventory->quantity,
            ]);

            return $transaction;
        });
    }

    /**
     * Get transaction summary for an inventory item (Excel-style)
     */
    public function getTransactionSummary(Inventory $inventory): array
    {
        return [
            'sku' => $inventory->sku,
            'name' => $inventory->name,
            'beginning_balance' => $inventory->beginning_balance,
            'incoming' => $inventory->incomingTransactions()->sum('quantity'),
            'outgoing' => $inventory->outgoingTransactions()->sum('quantity'),
            'returned' => $inventory->returnedTransactions()->sum('quantity'),
            'warranty' => $inventory->warrantyTransactions()->sum('quantity'),
            'ending_balance' => $inventory->calculateEndingBalance(),
            'supply_status' => $inventory->calculateSupplyStatus(),
            'total_value' => $inventory->calculateTotalValue(),
        ];
    }
}

<?php

namespace App\Http\Controllers;

use App\Models\Inventory;
use App\Models\InventoryTransaction;
use App\Services\InventoryTransactionService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;

class InventoryTransactionController extends Controller
{
    public function __construct(
        private InventoryTransactionService $transactionService
    ) {}

    /**
     * Display transaction history for an inventory item
     */
    public function index(Inventory $inventory)
    {
        $transactions = $inventory->transactions()
            ->orderBy('transaction_date', 'desc')
            ->orderBy('created_at', 'desc')
            ->paginate(50);

        // Get transaction summary (Excel-style)
        $summary = $this->transactionService->getTransactionSummary($inventory);

        return Inertia::render('Inventory/Transactions/Index', [
            'inventory' => $inventory->load('location'),
            'transactions' => $transactions,
            'summary' => $summary,
        ]);
    }

    /**
     * Show form for creating incoming transaction
     */
    public function createIncoming(Inventory $inventory)
    {
        return Inertia::render('Inventory/Transactions/CreateIncoming', [
            'inventory' => $inventory,
        ]);
    }

    /**
     * Store incoming transaction
     */
    public function storeIncoming(Request $request, Inventory $inventory)
    {
        $validated = $request->validate([
            'quantity' => 'required|integer|min:1|max:1000000',
            'unit_cost' => 'nullable|numeric|min:0|max:9999999.99',
            'transaction_date' => 'required|date|before_or_equal:today',
            'reference_number' => 'nullable|string|max:100',
            'received_by' => 'nullable|string|max:255',
            'verified_by' => 'nullable|string|max:255',
            'dr_number' => 'nullable|string|max:100',
            'invoice_number' => 'nullable|string|max:100',
            'odoo_reference' => 'nullable|string|max:100',
            'remarks' => 'nullable|string|max:1000',
        ], [
            'quantity.required' => 'Quantity is required',
            'quantity.min' => 'Quantity must be at least 1',
            'quantity.max' => 'Quantity cannot exceed 1,000,000',
            'transaction_date.required' => 'Date received is required',
            'transaction_date.before_or_equal' => 'Date cannot be in the future',
        ]);

        try {
            $this->transactionService->createIncoming($inventory, $validated);

            return redirect()->route('inventory.transactions.index', $inventory)
                ->with('success', 'Incoming transaction recorded successfully.');
        } catch (\Exception $e) {
            Log::error('Failed to record incoming transaction', [
                'inventory_id' => $inventory->id,
                'error' => $e->getMessage()
            ]);

            return back()->with('error', 'Failed to record transaction: ' . $e->getMessage());
        }
    }

    /**
     * Show form for creating outgoing transaction
     */
    public function createOutgoing(Inventory $inventory)
    {
        return Inertia::render('Inventory/Transactions/CreateOutgoing', [
            'inventory' => $inventory,
        ]);
    }

    /**
     * Store outgoing transaction
     */
    public function storeOutgoing(Request $request, Inventory $inventory)
    {
        $validated = $request->validate([
            'quantity' => 'required|integer|min:1|max:1000000',
            'unit_cost' => 'nullable|numeric|min:0|max:9999999.99',
            'transaction_date' => 'required|date|before_or_equal:today',
            'customer' => 'required|string|max:255',
            'location' => 'nullable|string|max:255',
            'serial_number' => 'nullable|string|max:100',
            'po_number' => 'nullable|string|max:100',
            'dr_number' => 'nullable|string|max:100',
            'odoo_reference' => 'nullable|string|max:100',
            'requested_by' => 'nullable|string|max:255',
            'remarks' => 'nullable|string|max:1000',
        ], [
            'quantity.required' => 'Quantity is required',
            'quantity.min' => 'Quantity must be at least 1',
            'quantity.max' => 'Quantity cannot exceed 1,000,000',
            'customer.required' => 'Customer name is required',
            'transaction_date.required' => 'Date is required',
            'transaction_date.before_or_equal' => 'Date cannot be in the future',
        ]);

        try {
            $this->transactionService->createOutgoing($inventory, $validated);

            return redirect()->route('inventory.transactions.index', $inventory)
                ->with('success', 'Outgoing transaction recorded successfully.');
        } catch (\Exception $e) {
            Log::error('Failed to record outgoing transaction', [
                'inventory_id' => $inventory->id,
                'error' => $e->getMessage()
            ]);

            return back()->with('error', 'Failed to record transaction: ' . $e->getMessage());
        }
    }

    /**
     * Show form for creating return transaction
     */
    public function createReturn(Inventory $inventory)
    {
        return Inertia::render('Inventory/Transactions/CreateReturn', [
            'inventory' => $inventory,
        ]);
    }

    /**
     * Store return transaction
     */
    public function storeReturn(Request $request, Inventory $inventory)
    {
        $validated = $request->validate([
            'quantity' => 'required|integer|min:1|max:1000000',
            'unit_cost' => 'nullable|numeric|min:0|max:9999999.99',
            'transaction_date' => 'nullable|date',
            'customer' => 'required|string|max:255',
            'location' => 'nullable|string|max:255',
            'serial_number' => 'nullable|string|max:100',
            'returned_date' => 'required|date|before_or_equal:today',
            'transmittal_number' => 'nullable|string|max:100',
            'purpose' => 'nullable|string|max:255',
            'remarks' => 'nullable|string|max:1000',
        ], [
            'quantity.required' => 'Quantity is required',
            'quantity.min' => 'Quantity must be at least 1',
            'customer.required' => 'Customer name is required',
            'returned_date.required' => 'Returned date is required',
            'returned_date.before_or_equal' => 'Returned date cannot be in the future',
        ]);

        try {
            $this->transactionService->createReturned($inventory, $validated);

            return redirect()->route('inventory.transactions.index', $inventory)
                ->with('success', 'Return transaction recorded successfully.');
        } catch (\Exception $e) {
            Log::error('Failed to record return transaction', [
                'inventory_id' => $inventory->id,
                'error' => $e->getMessage()
            ]);

            return back()->with('error', 'Failed to record transaction: ' . $e->getMessage());
        }
    }

    /**
     * Show form for creating warranty transaction
     */
    public function createWarranty(Inventory $inventory)
    {
        return Inertia::render('Inventory/Transactions/CreateWarranty', [
            'inventory' => $inventory,
        ]);
    }

    /**
     * Store warranty transaction
     */
    public function storeWarranty(Request $request, Inventory $inventory)
    {
        $validated = $request->validate([
            'quantity' => 'required|integer|min:1|max:1000000',
            'unit_cost' => 'nullable|numeric|min:0|max:9999999.99',
            'transaction_date' => 'required|date|before_or_equal:today',
            'customer' => 'nullable|string|max:255',
            'location' => 'nullable|string|max:255',
            'batch_number' => 'nullable|string|max:100',
            'expiration_date' => 'nullable|date|after:today',
            'remarks' => 'nullable|string|max:1000',
        ], [
            'quantity.required' => 'Quantity is required',
            'quantity.min' => 'Quantity must be at least 1',
            'transaction_date.required' => 'Date received is required',
            'transaction_date.before_or_equal' => 'Date cannot be in the future',
            'expiration_date.after' => 'Expiration date must be in the future',
        ]);

        try {
            $this->transactionService->createWarranty($inventory, $validated);

            return redirect()->route('inventory.transactions.index', $inventory)
                ->with('success', 'Warranty transaction recorded successfully.');
        } catch (\Exception $e) {
            Log::error('Failed to record warranty transaction', [
                'inventory_id' => $inventory->id,
                'error' => $e->getMessage()
            ]);

            return back()->with('error', 'Failed to record transaction: ' . $e->getMessage());
        }
    }

    /**
     * Display a specific transaction
     */
    public function show(Inventory $inventory, InventoryTransaction $transaction)
    {
        if ($transaction->inventory_id !== $inventory->id) {
            abort(404);
        }

        return Inertia::render('Inventory/Transactions/Show', [
            'inventory' => $inventory,
            'transaction' => $transaction,
        ]);
    }

    /**
     * Delete a transaction (recalculates inventory)
     */
    public function destroy(Inventory $inventory, InventoryTransaction $transaction)
    {
        if ($transaction->inventory_id !== $inventory->id) {
            abort(404);
        }

        try {
            $transaction->delete();
            $inventory->updateCalculatedFields();

            return redirect()
                ->route('inventory.transactions.index', $inventory)
                ->with('success', 'Transaction deleted successfully');
        } catch (\Exception $e) {
            return back()->withErrors(['error' => $e->getMessage()]);
        }
    }
}

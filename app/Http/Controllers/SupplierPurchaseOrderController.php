<?php

namespace App\Http\Controllers;

use App\Models\Inventory;
use App\Models\SupplierPurchaseOrder;
use App\Models\SupplierPurchaseOrderItem;
use App\Models\ClientPurchaseOrderItem;
use App\Services\StockAllocationService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;

class SupplierPurchaseOrderController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $supplierPOs = SupplierPurchaseOrder::with(['items.inventory'])
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($po) {
                return [
                    'id' => $po->id,
                    'po_number' => $po->po_number,
                    'supplier_name' => $po->supplier_name,
                    'status' => $po->status,
                    'expected_delivery_date' => $po->expected_delivery_date,
                    'total_items' => $po->total_items,
                    'total_quantity' => $po->total_quantity,
                    'total_received' => $po->total_received,
                    'total_amount' => $po->total_amount,
                    'remarks' => $po->remarks,
                    'created_at' => $po->created_at,
                ];
            });

        return Inertia::render('SupplierPurchaseOrders/Index', [
            'supplierPurchaseOrders' => $supplierPOs,
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        $inventoryItems = Inventory::with('location')
            ->orderBy('name')
            ->get()
            ->map(fn($item) => [
                'id' => $item->id,
                'sku' => $item->sku,
                'name' => $item->name,
                'quantity' => $item->quantity,
                'allocated_quantity' => $item->allocated_quantity,
                'incoming_quantity' => $item->incoming_quantity,
                'available_quantity' => $item->available_quantity,
                'unit_price' => $item->unit_price ?? 0,
            ]);

        return Inertia::render('SupplierPurchaseOrders/Create', [
            'inventoryItems' => $inventoryItems,
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'po_number' => 'required|unique:supplier_purchase_orders',
            'supplier_name' => 'required|string|max:255',
            'status' => 'required|in:pending,ordered,partial,received,cancelled',
            'expected_delivery_date' => 'required|date',
            'remarks' => 'nullable|string',
            'items' => 'required|array|min:1',
            'items.*.inventory_id' => 'required|exists:inventories,id',
            'items.*.quantity' => 'required|integer|min:1',
            'items.*.unit_price' => 'required|numeric|min:0',
            'items.*.uom' => 'nullable|string|max:50',
            'items.*.remarks' => 'nullable|string',
        ]);

        DB::transaction(function () use ($validated) {
            $po = SupplierPurchaseOrder::create([
                'po_number' => $validated['po_number'],
                'supplier_name' => $validated['supplier_name'],
                'status' => $validated['status'],
                'expected_delivery_date' => $validated['expected_delivery_date'],
                'remarks' => $validated['remarks'] ?? null,
            ]);

            foreach ($validated['items'] as $itemData) {
                SupplierPurchaseOrderItem::create([
                    'supplier_purchase_order_id' => $po->id,
                    'inventory_id' => $itemData['inventory_id'],
                    'quantity' => $itemData['quantity'],
                    'quantity_received' => 0,
                    'unit_price' => $itemData['unit_price'],
                    'total' => $itemData['quantity'] * $itemData['unit_price'],
                    'uom' => $itemData['uom'] ?? null,
                    'remarks' => $itemData['remarks'] ?? null,
                ]);

                // Update inventory incoming quantity
                $inventory = Inventory::find($itemData['inventory_id']);
                $inventory->increment('incoming_quantity', $itemData['quantity']);
            }
        });

        return redirect()->route('supplier-purchase-orders.index')
            ->with('success', 'Supplier purchase order created successfully.');
    }

    /**
     * Display the specified resource.
     */
    public function show(SupplierPurchaseOrder $supplierPurchaseOrder)
    {
        $supplierPurchaseOrder->load(['items.inventory.location']);

        return Inertia::render('SupplierPurchaseOrders/Show', [
            'supplierPurchaseOrder' => $supplierPurchaseOrder,
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, SupplierPurchaseOrder $supplierPurchaseOrder)
    {
        $validated = $request->validate([
            'status' => 'required|in:pending,ordered,partial,received,cancelled',
            'expected_delivery_date' => 'required|date',
            'remarks' => 'nullable|string',
        ]);

        $supplierPurchaseOrder->update($validated);

        return redirect()->back()->with('success', 'Supplier purchase order updated successfully.');
    }

    /**
     * Receive items from supplier with auto-allocation to pending client orders
     */
    public function receive(Request $request, SupplierPurchaseOrder $supplierPurchaseOrder)
    {
        $validated = $request->validate([
            'items' => 'required|array',
            'items.*.id' => 'required|exists:supplier_purchase_order_items,id',
            'items.*.quantity_received' => 'required|integer|min:0',
            'auto_allocate' => 'nullable|boolean',
        ]);

        $autoAllocate = $validated['auto_allocate'] ?? true;
        $allocationLog = [];

        DB::transaction(function () use ($validated, $supplierPurchaseOrder, $autoAllocate, &$allocationLog) {
            foreach ($validated['items'] as $itemData) {
                $item = SupplierPurchaseOrderItem::find($itemData['id']);
                $receivedQty = $itemData['quantity_received'];
                $previousReceived = $item->quantity_received;
                $newReceived = $receivedQty - $previousReceived;

                if ($newReceived > 0) {
                    // Update item received quantity
                    $item->update(['quantity_received' => $receivedQty]);

                    // Update inventory stock
                    $inventory = $item->inventory;
                    $inventory->increment('quantity', $newReceived);
                    $inventory->decrement('incoming_quantity', $newReceived);

                    // Auto-allocation logic: Check if there are pending client orders for this item
                    if ($autoAllocate) {
                        $allocated = $this->autoAllocateStock($inventory, $newReceived);
                        if ($allocated > 0) {
                            $allocationLog[] = [
                                'item' => $inventory->name,
                                'received' => $newReceived,
                                'allocated' => $allocated,
                                'remaining' => $newReceived - $allocated,
                            ];
                        }
                    }
                }
            }

            // Update PO status based on received quantities
            $totalItems = $supplierPurchaseOrder->items()->count();
            $fullyReceived = $supplierPurchaseOrder->items()
                ->whereColumn('quantity_received', '>=', 'quantity')
                ->count();
            $partiallyReceived = $supplierPurchaseOrder->items()
                ->where('quantity_received', '>', 0)
                ->whereColumn('quantity_received', '<', 'quantity')
                ->count();

            if ($fullyReceived === $totalItems) {
                $supplierPurchaseOrder->update(['status' => 'received']);
            } elseif ($partiallyReceived > 0 || $fullyReceived > 0) {
                $supplierPurchaseOrder->update(['status' => 'partial']);
            }
        });

        $message = 'Items received successfully.';
        if (!empty($allocationLog)) {
            $totalAllocated = array_sum(array_column($allocationLog, 'allocated'));
            $message .= " Auto-allocated {$totalAllocated} units to pending client orders.";
        }

        return redirect()->back()->with('success', $message);
    }

    /**
     * Auto-allocate received stock to pending client orders
     * Returns the total quantity allocated
     */
    private function autoAllocateStock(Inventory $inventory, int $receivedQty): int
    {
        $allocationService = new StockAllocationService();
        $result = $allocationService->autoAllocate($inventory, $receivedQty);
        return $result['allocated'];
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(SupplierPurchaseOrder $supplierPurchaseOrder)
    {
        DB::transaction(function () use ($supplierPurchaseOrder) {
            // Revert incoming quantities
            foreach ($supplierPurchaseOrder->items as $item) {
                $inventory = $item->inventory;
                $unreceived = $item->quantity - $item->quantity_received;
                if ($unreceived > 0) {
                    $inventory->decrement('incoming_quantity', $unreceived);
                }
            }

            $supplierPurchaseOrder->delete();
        });

        return redirect()->back()->with('success', 'Supplier purchase order deleted successfully.');
    }
}

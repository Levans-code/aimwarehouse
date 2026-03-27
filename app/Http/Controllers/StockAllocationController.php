<?php

namespace App\Http\Controllers;

use App\Models\Inventory;
use App\Models\ClientPurchaseOrderItem;
use App\Services\StockAllocationService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class StockAllocationController extends Controller
{
    protected $allocationService;

    public function __construct(StockAllocationService $allocationService)
    {
        $this->allocationService = $allocationService;
    }

    /**
     * Get allocation suggestions for an inventory item
     */
    public function suggestions(Inventory $inventory)
    {
        $suggestions = $this->allocationService->getAllocationSuggestions($inventory);

        return response()->json([
            'success' => true,
            'data' => $suggestions,
        ]);
    }

    /**
     * Manually trigger auto-allocation for an inventory item
     */
    public function autoAllocate(Request $request, Inventory $inventory)
    {
        $validated = $request->validate([
            'quantity' => 'required|integer|min:1',
        ]);

        $quantity = min($validated['quantity'], $inventory->available_quantity);

        if ($quantity <= 0) {
            return response()->json([
                'success' => false,
                'message' => 'No available stock to allocate.',
            ], 400);
        }

        $result = $this->allocationService->autoAllocate($inventory, $quantity);

        return response()->json([
            'success' => true,
            'message' => "Allocated {$result['allocated']} units to pending client orders.",
            'data' => $result,
        ]);
    }

    /**
     * Manually allocate stock to a specific client order item
     */
    public function manualAllocate(Request $request, ClientPurchaseOrderItem $clientItem)
    {
        $validated = $request->validate([
            'quantity' => 'required|integer|min:1',
        ]);

        $success = DB::transaction(function () use ($clientItem, $validated) {
            return $this->allocationService->manualAllocate($clientItem, $validated['quantity']);
        });

        if ($success) {
            return response()->json([
                'success' => true,
                'message' => "Allocated {$validated['quantity']} units successfully.",
            ]);
        }

        return response()->json([
            'success' => false,
            'message' => 'Unable to allocate. Check available stock and order requirements.',
        ], 400);
    }

    /**
     * Deallocate stock from a client order item
     */
    public function deallocate(Request $request, ClientPurchaseOrderItem $clientItem)
    {
        $validated = $request->validate([
            'quantity' => 'required|integer|min:1',
        ]);

        $success = DB::transaction(function () use ($clientItem, $validated) {
            return $this->allocationService->deallocate($clientItem, $validated['quantity']);
        });

        if ($success) {
            return response()->json([
                'success' => true,
                'message' => "Deallocated {$validated['quantity']} units successfully.",
            ]);
        }

        return response()->json([
            'success' => false,
            'message' => 'Unable to deallocate.',
        ], 400);
    }

    /**
     * Batch auto-allocate all items with available stock
     */
    public function batchAutoAllocate(Request $request)
    {
        $validated = $request->validate([
            'inventory_ids' => 'nullable|array',
            'inventory_ids.*' => 'exists:inventories,id',
        ]);

        $query = Inventory::query();
        
        if (!empty($validated['inventory_ids'])) {
            $query->whereIn('id', $validated['inventory_ids']);
        } else {
            // Only items with available stock and pending allocations
            $query->where('allocated_quantity', '>', 0);
        }

        $inventories = $query->get();
        $totalAllocated = 0;
        $results = [];

        DB::transaction(function () use ($inventories, &$totalAllocated, &$results) {
            foreach ($inventories as $inventory) {
                if ($inventory->available_quantity > 0) {
                    $result = $this->allocationService->autoAllocate($inventory, $inventory->available_quantity);
                    
                    if ($result['allocated'] > 0) {
                        $totalAllocated += $result['allocated'];
                        $results[] = [
                            'inventory_id' => $inventory->id,
                            'inventory_name' => $inventory->name,
                            'allocated' => $result['allocated'],
                        ];
                    }
                }
            }
        });

        return response()->json([
            'success' => true,
            'message' => "Batch allocation complete. Allocated {$totalAllocated} units across " . count($results) . " items.",
            'data' => [
                'total_allocated' => $totalAllocated,
                'items' => $results,
            ],
        ]);
    }
}

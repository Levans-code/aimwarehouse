<?php

namespace App\Services;

use App\Models\Inventory;
use App\Models\ClientPurchaseOrderItem;
use Illuminate\Support\Facades\Log;

class StockAllocationService
{
    /**
     * Auto-allocate available stock to pending client orders (FIFO)
     * 
     * @param Inventory $inventory
     * @param int $availableQty - Quantity to allocate
     * @return array ['allocated' => int, 'items' => array]
     */
    public function autoAllocate(Inventory $inventory, int $availableQty): array
    {
        if ($availableQty <= 0) {
            return ['allocated' => 0, 'items' => []];
        }

        // Get pending client order items that need this inventory item
        // Ordered by created_at (FIFO - First In First Out)
        $pendingItems = ClientPurchaseOrderItem::where('inventory_id', $inventory->id)
            ->whereHas('client.clientPurchaseOrder', function ($query) {
                $query->whereIn('status', ['pending', 'ordered']);
            })
            ->where('quantity_to_receive', '>', 0)
            ->orderBy('created_at', 'asc')
            ->get();

        $totalAllocated = 0;
        $remainingStock = $availableQty;
        $allocatedItems = [];

        foreach ($pendingItems as $clientItem) {
            if ($remainingStock <= 0) {
                break;
            }

            $needed = $clientItem->quantity_to_receive;
            $toAllocate = min($needed, $remainingStock);

            // Reduce quantity_to_receive (tracks fulfillment progress)
            $clientItem->decrement('quantity_to_receive', $toAllocate);

            $totalAllocated += $toAllocate;
            $remainingStock -= $toAllocate;

            $allocatedItems[] = [
                'client_po_item_id' => $clientItem->id,
                'client_po_id' => $clientItem->client->client_purchase_order_id,
                'client_name' => $clientItem->client->client_name,
                'allocated_quantity' => $toAllocate,
                'remaining_needed' => $clientItem->quantity_to_receive,
            ];

            Log::info("Stock auto-allocated", [
                'inventory_id' => $inventory->id,
                'inventory_name' => $inventory->name,
                'client_po_item_id' => $clientItem->id,
                'allocated' => $toAllocate,
                'remaining_to_receive' => $clientItem->quantity_to_receive,
            ]);
        }

        return [
            'allocated' => $totalAllocated,
            'remaining' => $remainingStock,
            'items' => $allocatedItems,
        ];
    }

    /**
     * Manually allocate stock to specific client order
     * 
     * @param ClientPurchaseOrderItem $clientItem
     * @param int $quantity
     * @return bool
     */
    public function manualAllocate(ClientPurchaseOrderItem $clientItem, int $quantity): bool
    {
        $inventory = $clientItem->inventory;

        // Check if enough available stock
        if ($inventory->available_quantity < $quantity) {
            Log::warning("Insufficient stock for manual allocation", [
                'inventory_id' => $inventory->id,
                'available' => $inventory->available_quantity,
                'requested' => $quantity,
            ]);
            return false;
        }

        // Check if not over-allocating to this order
        if ($quantity > $clientItem->quantity_to_receive) {
            Log::warning("Over-allocation attempt", [
                'client_po_item_id' => $clientItem->id,
                'needed' => $clientItem->quantity_to_receive,
                'requested' => $quantity,
            ]);
            return false;
        }

        // Perform allocation
        $clientItem->quantity_to_receive -= $quantity;
        $clientItem->save();

        Log::info("Stock manually allocated", [
            'inventory_id' => $inventory->id,
            'client_po_item_id' => $clientItem->id,
            'allocated' => $quantity,
            'remaining_to_receive' => $clientItem->quantity_to_receive,
        ]);

        return true;
    }

    /**
     * Deallocate stock (e.g., when client order is cancelled)
     * 
     * @param ClientPurchaseOrderItem $clientItem
     * @param int $quantity
     * @return bool
     */
    public function deallocate(ClientPurchaseOrderItem $clientItem, int $quantity): bool
    {
        // Return stock to available pool
        $clientItem->quantity_to_receive += $quantity;
        $clientItem->save();

        Log::info("Stock deallocated", [
            'inventory_id' => $clientItem->inventory_id,
            'client_po_item_id' => $clientItem->id,
            'deallocated' => $quantity,
            'now_needs' => $clientItem->quantity_to_receive,
        ]);

        return true;
    }

    /**
     * Get allocation suggestions for an inventory item
     * Shows which client orders are waiting and could be fulfilled
     * 
     * @param Inventory $inventory
     * @return array
     */
    public function getAllocationSuggestions(Inventory $inventory): array
    {
        $availableStock = $inventory->available_quantity;
        
        $pendingItems = ClientPurchaseOrderItem::where('inventory_id', $inventory->id)
            ->whereHas('client.clientPurchaseOrder', function ($query) {
                $query->whereIn('status', ['pending', 'ordered']);
            })
            ->where('quantity_to_receive', '>', 0)
            ->with(['client.clientPurchaseOrder'])
            ->orderBy('created_at', 'asc')
            ->get();

        $suggestions = [];
        $remainingStock = $availableStock;

        foreach ($pendingItems as $item) {
            $canFulfill = min($item->quantity_to_receive, max(0, $remainingStock));
            $suggestions[] = [
                'client_po_number' => $item->client->clientPurchaseOrder->po_number,
                'client_name' => $item->client->client_name,
                'needed' => $item->quantity_to_receive,
                'can_fulfill' => $canFulfill,
                'fulfillment_percentage' => $item->quantity_to_receive > 0 
                    ? round(($canFulfill / $item->quantity_to_receive) * 100, 1)
                    : 0,
                'priority' => $item->created_at->diffInDays(now()),
            ];
            $remainingStock -= $canFulfill;
        }

        return [
            'available_stock' => $availableStock,
            'total_needed' => $pendingItems->sum('quantity_to_receive'),
            'suggestions' => $suggestions,
        ];
    }
}

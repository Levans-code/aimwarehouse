<?php

namespace App\Http\Controllers;

use App\Models\PickingList;
use App\Models\PickingListItem;
use App\Models\ClientPurchaseOrder;
use App\Models\Inventory;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class PickingListController extends Controller
{
    /**
     * Display a listing of picking lists
     */
    public function index()
    {
        $pickingLists = PickingList::with(['clientPurchaseOrder', 'assignedTo', 'items.inventory'])
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($list) {
                return [
                    'id' => $list->id,
                    'picking_list_number' => $list->picking_list_number,
                    'status' => $list->status,
                    'client_po_number' => $list->clientPurchaseOrder?->po_number,
                    'assigned_to' => $list->assignedTo?->name,
                    'total_items' => $list->total_items,
                    'total_picked' => $list->total_picked,
                    'progress_percentage' => $list->progress_percentage,
                    'started_at' => $list->started_at,
                    'completed_at' => $list->completed_at,
                    'created_at' => $list->created_at,
                ];
            });

        return Inertia::render('PickingLists/Index', [
            'pickingLists' => $pickingLists,
        ]);
    }

    /**
     * Create picking list from client PO
     */
    public function createFromClientPO(Request $request)
    {
        $validated = $request->validate([
            'client_purchase_order_id' => 'required|exists:client_purchase_orders,id',
            'assigned_to_user_id' => 'nullable|exists:users,id',
        ]);

        $clientPO = ClientPurchaseOrder::with('clients.items.inventory')->findOrFail($validated['client_purchase_order_id']);

        DB::transaction(function () use ($clientPO, $validated) {
            $pickingList = PickingList::create([
                'picking_list_number' => $this->generatePickingListNumber(),
                'client_purchase_order_id' => $clientPO->id,
                'status' => 'pending',
                'assigned_to_user_id' => $validated['assigned_to_user_id'] ?? null,
            ]);

            // Create picking list items from client PO items
            foreach ($clientPO->clients as $client) {
                foreach ($client->items as $poItem) {
                    PickingListItem::create([
                        'picking_list_id' => $pickingList->id,
                        'inventory_id' => $poItem->inventory_id,
                        'quantity_requested' => $poItem->quantity,
                        'from_bin_location' => $poItem->inventory->bin_location,
                    ]);
                }
            }
        });

        return redirect()->route('picking-lists.index')
            ->with('success', 'Picking list created successfully.');
    }

    /**
     * Show picking list details
     */
    public function show(PickingList $pickingList)
    {
        $pickingList->load(['items.inventory', 'clientPurchaseOrder', 'assignedTo']);

        return Inertia::render('PickingLists/Show', [
            'pickingList' => $pickingList,
        ]);
    }

    /**
     * Start picking process
     */
    public function start(PickingList $pickingList)
    {
        $pickingList->update([
            'status' => 'in_progress',
            'started_at' => now(),
        ]);

        return redirect()->back()->with('success', 'Picking started.');
    }

    /**
     * Scan and pick item
     */
    public function scanAndPick(Request $request, PickingList $pickingList)
    {
        $validated = $request->validate([
            'barcode' => 'required|string',
            'quantity' => 'required|integer|min:1',
            'picking_list_item_id' => 'required|exists:picking_list_items,id',
        ]);

        $item = PickingListItem::findOrFail($validated['picking_list_item_id']);
        
        // Verify barcode matches
        if ($item->inventory->barcode !== $validated['barcode']) {
            return back()->withErrors(['barcode' => 'Barcode does not match expected item.']);
        }

        // Check if not exceeding requested quantity
        if ($item->quantity_picked + $validated['quantity'] > $item->quantity_requested) {
            return back()->withErrors(['quantity' => 'Cannot pick more than requested.']);
        }

        DB::transaction(function () use ($item, $validated) {
            $item->increment('quantity_picked', $validated['quantity']);
            $item->update([
                'picked_barcode' => $validated['barcode'],
                'is_picked' => $item->quantity_picked >= $item->quantity_requested,
                'picked_at' => $item->quantity_picked >= $item->quantity_requested ? now() : $item->picked_at,
            ]);

            // Check if all items picked
            $allPicked = $item->pickingList->items()->where('is_picked', false)->count() === 0;
            if ($allPicked) {
                $item->pickingList->update([
                    'status' => 'completed',
                    'completed_at' => now(),
                ]);
            }
        });

        return redirect()->back()->with('success', 'Item picked successfully.');
    }

    /**
     * Complete picking list
     */
    public function complete(PickingList $pickingList)
    {
        $pickingList->update([
            'status' => 'completed',
            'completed_at' => now(),
        ]);

        return redirect()->back()->with('success', 'Picking list completed.');
    }

    /**
     * Generate unique picking list number
     */
    private function generatePickingListNumber(): string
    {
        $prefix = 'PICK';
        $date = now()->format('Ymd');
        $lastList = PickingList::whereDate('created_at', today())
            ->orderBy('id', 'desc')
            ->first();
        
        $sequence = $lastList ? ((int) substr($lastList->picking_list_number, -4)) + 1 : 1;
        
        return sprintf('%s-%s-%04d', $prefix, $date, $sequence);
    }
}

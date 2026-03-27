<?php

namespace App\Http\Controllers;

use App\Models\PutawayTask;
use App\Models\PutawayTaskItem;
use App\Models\SupplierPurchaseOrder;
use App\Models\Inventory;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class PutawayTaskController extends Controller
{
    /**
     * Display a listing of putaway tasks
     */
    public function index()
    {
        $putawayTasks = PutawayTask::with(['supplierPurchaseOrder', 'assignedTo', 'items.inventory'])
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($task) {
                return [
                    'id' => $task->id,
                    'putaway_task_number' => $task->putaway_task_number,
                    'status' => $task->status,
                    'supplier_po_number' => $task->supplierPurchaseOrder?->po_number,
                    'assigned_to' => $task->assignedTo?->name,
                    'total_items' => $task->total_items,
                    'total_putaway' => $task->total_putaway,
                    'progress_percentage' => $task->progress_percentage,
                    'started_at' => $task->started_at,
                    'completed_at' => $task->completed_at,
                    'created_at' => $task->created_at,
                ];
            });

        return Inertia::render('PutawayTasks/Index', [
            'putawayTasks' => $putawayTasks,
        ]);
    }

    /**
     * Create putaway task from supplier PO
     */
    public function createFromSupplierPO(Request $request)
    {
        $validated = $request->validate([
            'supplier_purchase_order_id' => 'required|exists:supplier_purchase_orders,id',
            'assigned_to_user_id' => 'nullable|exists:users,id',
            'items' => 'required|array',
            'items.*.inventory_id' => 'required|exists:inventories,id',
            'items.*.quantity' => 'required|integer|min:1',
            'items.*.suggested_location' => 'nullable|string',
        ]);

        $supplierPO = SupplierPurchaseOrder::findOrFail($validated['supplier_purchase_order_id']);

        DB::transaction(function () use ($supplierPO, $validated) {
            $putawayTask = PutawayTask::create([
                'putaway_task_number' => $this->generatePutawayTaskNumber(),
                'supplier_purchase_order_id' => $supplierPO->id,
                'status' => 'pending',
                'assigned_to_user_id' => $validated['assigned_to_user_id'] ?? null,
            ]);

            foreach ($validated['items'] as $itemData) {
                PutawayTaskItem::create([
                    'putaway_task_id' => $putawayTask->id,
                    'inventory_id' => $itemData['inventory_id'],
                    'quantity_to_putaway' => $itemData['quantity'],
                    'to_bin_location' => $itemData['suggested_location'] ?? null,
                ]);
            }
        });

        return redirect()->route('putaway-tasks.index')
            ->with('success', 'Putaway task created successfully.');
    }

    /**
     * Start putaway process
     */
    public function start(PutawayTask $putawayTask)
    {
        $putawayTask->update([
            'status' => 'in_progress',
            'started_at' => now(),
        ]);

        return redirect()->back()->with('success', 'Putaway started.');
    }

    /**
     * Scan and putaway item
     */
    public function scanAndPutaway(Request $request, PutawayTask $putawayTask)
    {
        $validated = $request->validate([
            'barcode' => 'required|string',
            'quantity' => 'required|integer|min:1',
            'putaway_task_item_id' => 'required|exists:putaway_task_items,id',
            'bin_location' => 'required|string',
            'zone' => 'nullable|string',
            'aisle' => 'nullable|string',
            'rack' => 'nullable|string',
            'shelf' => 'nullable|string',
        ]);

        $item = PutawayTaskItem::findOrFail($validated['putaway_task_item_id']);
        
        // Verify barcode matches
        if ($item->inventory->barcode !== $validated['barcode']) {
            return back()->withErrors(['barcode' => 'Barcode does not match expected item.']);
        }

        // Check if not exceeding requested quantity
        if ($item->quantity_putaway + $validated['quantity'] > $item->quantity_to_putaway) {
            return back()->withErrors(['quantity' => 'Cannot putaway more than received.']);
        }

        DB::transaction(function () use ($item, $validated) {
            $item->increment('quantity_putaway', $validated['quantity']);
            $item->update([
                'scanned_barcode' => $validated['barcode'],
                'to_bin_location' => $validated['bin_location'],
                'to_zone' => $validated['zone'],
                'to_aisle' => $validated['aisle'],
                'to_rack' => $validated['rack'],
                'to_shelf' => $validated['shelf'],
                'is_putaway' => $item->quantity_putaway >= $item->quantity_to_putaway,
                'putaway_at' => $item->quantity_putaway >= $item->quantity_to_putaway ? now() : $item->putaway_at,
            ]);

            // Update inventory location
            if ($item->is_putaway) {
                $item->inventory->update([
                    'bin_location' => $validated['bin_location'],
                    'zone' => $validated['zone'],
                    'aisle' => $validated['aisle'],
                    'rack' => $validated['rack'],
                    'shelf' => $validated['shelf'],
                ]);
            }

            // Check if all items put away
            $allPutaway = $item->putawayTask->items()->where('is_putaway', false)->count() === 0;
            if ($allPutaway) {
                $item->putawayTask->update([
                    'status' => 'completed',
                    'completed_at' => now(),
                ]);
            }
        });

        return redirect()->back()->with('success', 'Item put away successfully.');
    }

    /**
     * Complete putaway task
     */
    public function complete(PutawayTask $putawayTask)
    {
        $putawayTask->update([
            'status' => 'completed',
            'completed_at' => now(),
        ]);

        return redirect()->back()->with('success', 'Putaway task completed.');
    }

    /**
     * Generate unique putaway task number
     */
    private function generatePutawayTaskNumber(): string
    {
        $prefix = 'PUT';
        $date = now()->format('Ymd');
        $lastTask = PutawayTask::whereDate('created_at', today())
            ->orderBy('id', 'desc')
            ->first();
        
        $sequence = $lastTask ? ((int) substr($lastTask->putaway_task_number, -4)) + 1 : 1;
        
        return sprintf('%s-%s-%04d', $prefix, $date, $sequence);
    }
}

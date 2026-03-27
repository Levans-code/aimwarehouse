<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;

use App\Http\Controllers\DeliveryController;
use App\Http\Controllers\UnifiedDeliveryController;
use App\Http\Controllers\InventoryController;
use App\Http\Controllers\InventoryTransactionController;
use App\Http\Controllers\MaterialTagController;
use App\Http\Controllers\PickingListController;
use App\Http\Controllers\PurchaseOrderController;
use App\Http\Controllers\PutawayTaskController;
use App\Http\Controllers\StockAllocationController;
use App\Http\Controllers\SupplierPurchaseOrderController;
use App\Http\Controllers\WarehouseLocationController;

Route::get('/', function () {
    return Inertia::render('welcome', [
        'canRegister' => Features::enabled(Features::registration()),
    ]);
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', function () {
        $totalSkus = \App\Models\Inventory::count();
        $totalItems = \App\Models\Inventory::sum('quantity');
        $lowStockItems = \App\Models\Inventory::whereColumn('quantity', '<=', 'min_stock_level')->count();
        $pendingDeliveries = \App\Models\Delivery::where('status', 'pending')->count();
        
        // Recent transactions for activity feed
        $recentTransactions = \App\Models\InventoryTransaction::with('inventory')
            ->latest()
            ->take(8)
            ->get()
            ->map(function ($transaction) {
                return [
                    'id' => $transaction->id,
                    'sku' => $transaction->inventory->sku ?? 'N/A',
                    'name' => $transaction->inventory->name ?? 'Unknown',
                    'type' => $transaction->type,
                    'quantity' => $transaction->quantity,
                    'date' => $transaction->created_at->format('M d, Y g:i A'),
                    'reference' => $transaction->reference_number,
                ];
            });
        
        // Inventory value calculation
        $totalValue = \App\Models\Inventory::selectRaw('SUM(quantity * unit_price) as total')->value('total');
        
        // Chart data - last 7 days transactions
        $chartData = collect(range(6, 0))->map(function ($daysAgo) {
            $date = now()->subDays($daysAgo);
            $incoming = \App\Models\InventoryTransaction::whereDate('created_at', $date)
                ->where('type', 'incoming')
                ->sum('quantity');
            $outgoing = \App\Models\InventoryTransaction::whereDate('created_at', $date)
                ->where('type', 'outgoing')
                ->sum('quantity');
            
            return [
                'date' => $date->format('M d'),
                'incoming' => $incoming,
                'outgoing' => $outgoing,
            ];
        });

        return Inertia::render('dashboard-enhanced', [
            'stats' => [
                ['icon' => 'Box', 'label' => 'Total SKUs', 'value' => $totalSkus, 'color' => '#43D6F9', 'trend' => '+12.5%'],
                ['icon' => 'Package', 'label' => 'Items In Stock', 'value' => number_format($totalItems), 'color' => '#10B981', 'trend' => '+8.2%'],
                ['icon' => 'AlertTriangle', 'label' => 'Low Stock Alert', 'value' => $lowStockItems, 'color' => '#F59E0B', 'trend' => $lowStockItems > 0 ? 'Action needed' : 'All good'],
                ['icon' => 'Truck', 'label' => 'Pending Deliveries', 'value' => $pendingDeliveries, 'color' => '#8B5CF6', 'trend' => $pendingDeliveries . ' active'],
            ],
            'recentActivity' => $recentTransactions,
            'totalValue' => '₱' . number_format($totalValue ?? 0, 2),
            'chartData' => $chartData,
        ]);
    })->name('dashboard');

    Route::resource('inventory', InventoryController::class)->except(['create', 'show', 'edit']);
    Route::get('inventory-export', [InventoryController::class, 'export'])->name('inventory.export');
    Route::post('inventory-import', [InventoryController::class, 'import'])->name('inventory.import');
    
    // Inventory Transactions (replicating Excel system)
    Route::get('inventory/{inventory}/transactions', [InventoryTransactionController::class, 'index'])->name('inventory.transactions.index');
    Route::get('inventory/{inventory}/transactions/incoming/create', [InventoryTransactionController::class, 'createIncoming'])->name('inventory.transactions.incoming.create');
    Route::post('inventory/{inventory}/transactions/incoming', [InventoryTransactionController::class, 'storeIncoming'])->name('inventory.transactions.incoming.store');
    Route::get('inventory/{inventory}/transactions/outgoing/create', [InventoryTransactionController::class, 'createOutgoing'])->name('inventory.transactions.outgoing.create');
    Route::post('inventory/{inventory}/transactions/outgoing', [InventoryTransactionController::class, 'storeOutgoing'])->name('inventory.transactions.outgoing.store');
    Route::get('inventory/{inventory}/transactions/returned/create', [InventoryTransactionController::class, 'createReturn'])->name('inventory.transactions.returned.create');
    Route::post('inventory/{inventory}/transactions/returned', [InventoryTransactionController::class, 'storeReturn'])->name('inventory.transactions.returned.store');
    Route::get('inventory/{inventory}/transactions/warranty/create', [InventoryTransactionController::class, 'createWarranty'])->name('inventory.transactions.warranty.create');
    Route::post('inventory/{inventory}/transactions/warranty', [InventoryTransactionController::class, 'storeWarranty'])->name('inventory.transactions.warranty.store');
    Route::get('inventory/{inventory}/transactions/{transaction}', [InventoryTransactionController::class, 'show'])->name('inventory.transactions.show');
    Route::delete('inventory/{inventory}/transactions/{transaction}', [InventoryTransactionController::class, 'destroy'])->name('inventory.transactions.destroy');
    
    // Unified Deliveries - Use UnifiedDeliveryController for main deliveries page
    Route::get('deliveries', [UnifiedDeliveryController::class, 'index'])->name('deliveries.index');
    Route::post('deliveries', [UnifiedDeliveryController::class, 'store'])->name('deliveries.store');
    Route::patch('deliveries/{delivery}/status', [UnifiedDeliveryController::class, 'updateStatus'])->name('deliveries.update-status');
    Route::delete('deliveries/{delivery}', [UnifiedDeliveryController::class, 'destroy'])->name('deliveries.destroy');
    
    // Delivery Monitoring - Excel-style tracking system
    Route::get('delivery-monitoring', [UnifiedDeliveryController::class, 'monitoring'])->name('delivery-monitoring.index');
    
    Route::get('delivery-map', function () {
        return Inertia::render('delivery-map', [
            'deliveries' => \App\Models\Delivery::all(),
            'locations' => \App\Models\WarehouseLocation::all(),
        ]);
    })->name('delivery-map');
    
    // Purchase Orders - Unified System (handles both Client and Supplier POs)
    Route::get('purchase-orders', [PurchaseOrderController::class, 'index'])->name('purchase-orders.index');
    Route::get('purchase-orders/create', [PurchaseOrderController::class, 'create'])->name('purchase-orders.create');
    Route::post('purchase-orders', [PurchaseOrderController::class, 'store'])->name('purchase-orders.store');
    Route::get('purchase-orders/{purchaseOrder}', [PurchaseOrderController::class, 'show'])->name('purchase-orders.show');
    Route::put('purchase-orders/{purchaseOrder}', [PurchaseOrderController::class, 'update'])->name('purchase-orders.update');
    Route::delete('purchase-orders/{purchaseOrder}', [PurchaseOrderController::class, 'destroy'])->name('purchase-orders.destroy');
    
    // Supplier Purchase Orders
    Route::get('supplier-purchase-orders/create', [SupplierPurchaseOrderController::class, 'create'])->name('supplier-purchase-orders.create');
    Route::post('supplier-purchase-orders', [SupplierPurchaseOrderController::class, 'store'])->name('supplier-purchase-orders.store');
    Route::post('supplier-purchase-orders/{supplierPurchaseOrder}/receive', [SupplierPurchaseOrderController::class, 'receive'])->name('supplier-purchase-orders.receive');
    
    // Stock Allocation Management
    Route::prefix('stock-allocation')->group(function () {
        Route::get('inventory/{inventory}/suggestions', [StockAllocationController::class, 'suggestions'])->name('stock-allocation.suggestions');
        Route::post('inventory/{inventory}/auto-allocate', [StockAllocationController::class, 'autoAllocate'])->name('stock-allocation.auto-allocate');
        Route::post('client-item/{clientItem}/manual-allocate', [StockAllocationController::class, 'manualAllocate'])->name('stock-allocation.manual-allocate');
        Route::post('client-item/{clientItem}/deallocate', [StockAllocationController::class, 'deallocate'])->name('stock-allocation.deallocate');
        Route::post('batch-auto-allocate', [StockAllocationController::class, 'batchAutoAllocate'])->name('stock-allocation.batch-auto-allocate');
    });
    
    Route::resource('warehouse-locations', WarehouseLocationController::class)->except(['create', 'show', 'edit']);
    
    // Picking Lists
    Route::get('picking-lists', [PickingListController::class, 'index'])->name('picking-lists.index');
    Route::post('picking-lists/from-client-po', [PickingListController::class, 'createFromClientPO'])->name('picking-lists.from-client-po');
    Route::get('picking-lists/{pickingList}', [PickingListController::class, 'show'])->name('picking-lists.show');
    Route::post('picking-lists/{pickingList}/start', [PickingListController::class, 'start'])->name('picking-lists.start');
    Route::post('picking-lists/{pickingList}/scan-pick', [PickingListController::class, 'scanAndPick'])->name('picking-lists.scan-pick');
    Route::post('picking-lists/{pickingList}/complete', [PickingListController::class, 'complete'])->name('picking-lists.complete');
    
    // Putaway Tasks
    Route::get('putaway-tasks', [PutawayTaskController::class, 'index'])->name('putaway-tasks.index');
    Route::post('putaway-tasks/from-supplier-po', [PutawayTaskController::class, 'createFromSupplierPO'])->name('putaway-tasks.from-supplier-po');
    Route::get('putaway-tasks/{putawayTask}', [PutawayTaskController::class, 'show'])->name('putaway-tasks.show');
    Route::post('putaway-tasks/{putawayTask}/start', [PutawayTaskController::class, 'start'])->name('putaway-tasks.start');
    Route::post('putaway-tasks/{putawayTask}/scan-putaway', [PutawayTaskController::class, 'scanAndPutaway'])->name('putaway-tasks.scan-putaway');
    Route::post('putaway-tasks/{putawayTask}/complete', [PutawayTaskController::class, 'complete'])->name('putaway-tasks.complete');
    
    // Material Tags
    Route::get('material-tags', [MaterialTagController::class, 'index'])->name('material-tags.index');
    Route::post('material-tags/generate', [MaterialTagController::class, 'generate'])->name('material-tags.generate');
    Route::get('material-tags/{materialTag}/print', [MaterialTagController::class, 'print'])->name('material-tags.print');
    Route::post('material-tags/{materialTag}/cancel', [MaterialTagController::class, 'cancel'])->name('material-tags.cancel');
    
    Route::get('reports', function () {
        return Inertia::render('reports');
    })->name('reports');
});

require __DIR__.'/settings.php';

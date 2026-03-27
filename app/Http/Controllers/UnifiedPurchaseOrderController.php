<?php

namespace App\Http\Controllers;

use App\Models\ClientPurchaseOrder;
use App\Models\SupplierPurchaseOrder;
use Illuminate\Http\Request;
use Inertia\Inertia;

class UnifiedPurchaseOrderController extends Controller
{
    /**
     * Display unified view of both client and supplier purchase orders
     */
    public function index(Request $request)
    {
        $type = $request->query('type', 'all'); // all, client, supplier
        $status = $request->query('status');

        // Sample data for demonstration
        $sampleClientPOs = collect([
            [
                'id' => 1,
                'type' => 'client',
                'po_number' => 'CPO-2024-001',
                'party_name' => 'Tech Solutions Inc.',
                'status' => 'pending',
                'expected_delivery_date' => now()->addDays(10)->format('Y-m-d'),
                'total_items' => 4,
                'total_amount' => 87500.00,
                'created_at' => now()->subDays(2),
                'updated_at' => now()->subDays(2),
            ],
            [
                'id' => 2,
                'type' => 'client',
                'po_number' => 'CPO-2024-002',
                'party_name' => 'Global Enterprises Ltd.',
                'status' => 'ordered',
                'expected_delivery_date' => now()->addDays(15)->format('Y-m-d'),
                'total_items' => 2,
                'total_amount' => 358500.00,
                'created_at' => now()->subDays(5),
                'updated_at' => now()->subDays(5),
            ],
            [
                'id' => 3,
                'type' => 'client',
                'po_number' => 'CPO-2024-003',
                'party_name' => 'Metro Trading Co.',
                'status' => 'received',
                'expected_delivery_date' => now()->subDays(5)->format('Y-m-d'),
                'total_items' => 3,
                'total_amount' => 34750.00,
                'created_at' => now()->subDays(20),
                'updated_at' => now()->subDays(3),
            ],
        ]);

        $sampleSupplierPOs = collect([
            [
                'id' => 1,
                'type' => 'supplier',
                'po_number' => 'SPO-2024-001',
                'party_name' => 'Acme Supply Co.',
                'status' => 'ordered',
                'expected_delivery_date' => now()->addDays(7)->format('Y-m-d'),
                'total_items' => 5,
                'total_quantity' => 150,
                'total_received' => 0,
                'total_amount' => 125000.00,
                'created_at' => now()->subDays(3),
                'updated_at' => now()->subDays(3),
            ],
            [
                'id' => 2,
                'type' => 'supplier',
                'po_number' => 'SPO-2024-002',
                'party_name' => 'Industrial Parts Inc.',
                'status' => 'partial',
                'expected_delivery_date' => now()->addDays(5)->format('Y-m-d'),
                'total_items' => 3,
                'total_quantity' => 80,
                'total_received' => 45,
                'total_amount' => 89000.00,
                'created_at' => now()->subDays(7),
                'updated_at' => now()->subDays(1),
            ],
            [
                'id' => 3,
                'type' => 'supplier',
                'po_number' => 'SPO-2024-003',
                'party_name' => 'Office Supplies Direct',
                'status' => 'received',
                'expected_delivery_date' => now()->subDays(2)->format('Y-m-d'),
                'total_items' => 7,
                'total_quantity' => 200,
                'total_received' => 200,
                'total_amount' => 45600.00,
                'created_at' => now()->subDays(15),
                'updated_at' => now()->subDays(2),
            ],
            [
                'id' => 4,
                'type' => 'supplier',
                'po_number' => 'SPO-2024-004',
                'party_name' => 'Tech Hardware Warehouse',
                'status' => 'pending',
                'expected_delivery_date' => now()->addDays(12)->format('Y-m-d'),
                'total_items' => 4,
                'total_quantity' => 100,
                'total_received' => 0,
                'total_amount' => 178000.00,
                'created_at' => now()->subDays(1),
                'updated_at' => now()->subDays(1),
            ],
        ]);

        // Get Client POs (with sample data fallback)
        $clientPOs = collect([]);
        if (in_array($type, ['all', 'client'])) {
            $query = ClientPurchaseOrder::with(['clients.items.inventory'])
                ->orderBy('created_at', 'desc');

            if ($status) {
                $query->where('status', $status);
            }

            $dbClientPOs = $query->get()->map(function ($po) {
                return [
                    'id' => $po->id,
                    'type' => 'client',
                    'po_number' => $po->po_number,
                    'party_name' => $po->clients->pluck('client_name')->join(', '),
                    'status' => $po->status,
                    'expected_delivery_date' => $po->expected_delivery_date,
                    'total_items' => $po->total_items,
                    'total_amount' => $po->total_amount,
                    'created_at' => $po->created_at,
                    'updated_at' => $po->updated_at,
                ];
            });

            $clientPOs = $dbClientPOs->isEmpty() ? $sampleClientPOs : $dbClientPOs;
        }

        // Get Supplier POs (with sample data fallback)
        $supplierPOs = collect([]);
        if (in_array($type, ['all', 'supplier'])) {
            $query = SupplierPurchaseOrder::with(['items.inventory'])
                ->orderBy('created_at', 'desc');

            if ($status) {
                $query->where('status', $status);
            }

            $dbSupplierPOs = $query->get()->map(function ($po) {
                return [
                    'id' => $po->id,
                    'type' => 'supplier',
                    'po_number' => $po->po_number,
                    'party_name' => $po->supplier_name,
                    'status' => $po->status,
                    'expected_delivery_date' => $po->expected_delivery_date,
                    'total_items' => $po->total_items,
                    'total_quantity' => $po->total_quantity ?? 0,
                    'total_received' => $po->total_received ?? 0,
                    'total_amount' => $po->total_amount,
                    'created_at' => $po->created_at,
                    'updated_at' => $po->updated_at,
                ];
            });

            $supplierPOs = $dbSupplierPOs->isEmpty() ? $sampleSupplierPOs : $dbSupplierPOs;
        }

        // Merge and sort by created_at
        $allPOs = $clientPOs->concat($supplierPOs)
            ->sortByDesc('created_at')
            ->values();

        return Inertia::render('PurchaseOrders/Unified', [
            'purchaseOrders' => $allPOs,
            'filters' => [
                'type' => $type,
                'status' => $status,
            ],
        ]);
    }
}

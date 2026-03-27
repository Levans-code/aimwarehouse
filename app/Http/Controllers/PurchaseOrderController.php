<?php

namespace App\Http\Controllers;

use App\Models\Inventory;
use App\Models\ClientPurchaseOrder;
use App\Models\ClientPurchaseOrderClient;
use App\Models\ClientPurchaseOrderItem;
use App\Models\SupplierPurchaseOrder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class PurchaseOrderController extends Controller
{
    /**
     * Display a unified listing of client and supplier purchase orders with comprehensive sample data.
     */
    public function index(Request $request)
    {
        // Get client purchase orders
        $clientPOs = ClientPurchaseOrder::with(['clients.items.inventory'])
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($po) {
                return [
                    'id' => $po->id,
                    'type' => 'client',
                    'poNumber' => $po->po_number,
                    'supplier' => $po->clients->pluck('client_name')->join(', ') ?: 'Multiple Clients',
                    'items' => $po->total_items,
                    'totalAmount' => (float) $po->total_amount,
                    'orderDate' => $po->created_at->format('Y-m-d'),
                    'expectedDelivery' => $po->expected_delivery_date->format('Y-m-d'),
                    'status' => ucfirst($po->status),
                    'createdBy' => 'Admin User',
                    'approvedBy' => $po->approved_by,
                    'approvedDate' => $po->approved_at,
                    'itemDetails' => $po->clients->flatMap(function ($client) {
                        return $client->items->map(function ($item) {
                            return [
                                'name' => $item->inventory->name ?? 'Unknown',
                                'sku' => $item->inventory->sku ?? 'N/A',
                                'quantity' => $item->quantity,
                                'unitPrice' => (float) $item->unit_price,
                                'total' => (float) $item->total,
                            ];
                        });
                    })->toArray(),
                    'notes' => $po->remarks,
                    'clientName' => $po->clients->first()?->client_name ?? 'N/A',
                ];
            });

        // Get supplier purchase orders
        $supplierPOs = SupplierPurchaseOrder::with(['items.inventory'])
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($po) {
                return [
                    'id' => $po->id,
                    'type' => 'supplier',
                    'poNumber' => $po->po_number,
                    'supplier' => $po->supplier_name,
                    'items' => $po->total_items,
                    'totalAmount' => (float) $po->total_amount,
                    'orderDate' => $po->created_at->format('Y-m-d'),
                    'expectedDelivery' => optional($po->expected_delivery_date)->format('Y-m-d') ?? $po->created_at->addDays(7)->format('Y-m-d'),
                    'status' => ucfirst($po->status),
                    'createdBy' => 'Admin User',
                    'totalQuantity' => $po->total_quantity,
                    'totalReceived' => $po->total_received,
                    'itemDetails' => $po->items->map(function ($item) {
                        return [
                            'name' => $item->inventory->name ?? $item->item_name,
                            'sku' => $item->inventory->sku ?? 'N/A',
                            'quantity' => $item->quantity,
                            'received' => $item->quantity_received ?? 0,
                            'unitPrice' => (float) $item->unit_price,
                            'total' => (float) $item->total,
                        ];
                    })->toArray(),
                    'notes' => $po->remarks,
                ];
            });

        // For demonstration purposes, always use comprehensive sample data
        // Comment out this line to use real database data instead
        $allPurchaseOrders = collect($this->getSamplePurchaseOrders());
        
        // Uncomment below to use real database data:
        // if ($clientPOs->isEmpty() && $supplierPOs->isEmpty()) {
        //     $allPurchaseOrders = collect($this->getSamplePurchaseOrders());
        // } else {
        //     $allPurchaseOrders = $clientPOs->concat($supplierPOs)
        //         ->sortByDesc('orderDate')
        //         ->values();
        // }

        // Calculate statistics
        $stats = [
            'total' => $allPurchaseOrders->count(),
            'pending' => $allPurchaseOrders->filter(fn($po) => in_array(strtolower($po['status']), ['pending', 'pending approval']))->count(),
            'approved' => $allPurchaseOrders->filter(fn($po) => in_array(strtolower($po['status']), ['approved', 'ordered', 'received']))->count(),
            'totalValue' => $allPurchaseOrders->sum('totalAmount'),
        ];

        return Inertia::render('PurchaseOrders/Unified', [
            'purchaseOrders' => $allPurchaseOrders->values()->toArray(),
            'stats' => $stats,
            'filters' => [
                'type' => 'all',
            ],
        ]);
    }

    /**
     * Generate comprehensive sample purchase orders data
     */
    private function getSamplePurchaseOrders(): array
    {
        return [
            // Client POs
            [
                'id' => 1,
                'type' => 'client',
                'poNumber' => 'CPO-2024-001',
                'supplier' => 'Tech Solutions Inc.',
                'clientName' => 'Multiple Clients (3)',
                'clients' => [
                    [
                        'name' => 'Tech Solutions Inc.',
                        'contactPerson' => 'John Smith',
                        'email' => 'john.smith@techsolutions.com',
                        'phone' => '+63 917 123 4567',
                        'orderItems' => [
                            ['name' => 'Office Chairs (Executive)', 'sku' => 'OFC-001', 'quantity' => 30, 'unitPrice' => 3500.00, 'total' => 105000.00],
                            ['name' => 'Desk Lamps (LED)', 'sku' => 'OFC-002', 'quantity' => 25, 'unitPrice' => 1250.00, 'total' => 31250.00],
                            ['name' => 'Filing Cabinets (4-Drawer)', 'sku' => 'OFC-003', 'quantity' => 8, 'unitPrice' => 4500.00, 'total' => 36000.00],
                        ],
                        'subtotal' => 172250.00,
                    ],
                    [
                        'name' => 'Digital Innovations Corp.',
                        'contactPerson' => 'Sarah Lee',
                        'email' => 'sarah.lee@digitalinnovations.com',
                        'phone' => '+63 918 234 5678',
                        'orderItems' => [
                            ['name' => 'Office Chairs (Executive)', 'sku' => 'OFC-001', 'quantity' => 15, 'unitPrice' => 3500.00, 'total' => 52500.00],
                            ['name' => 'Computer Monitors (24-inch)', 'sku' => 'TECH-001', 'quantity' => 12, 'unitPrice' => 8500.00, 'total' => 102000.00],
                            ['name' => 'Wireless Keyboards', 'sku' => 'TECH-002', 'quantity' => 15, 'unitPrice' => 1800.00, 'total' => 27000.00],
                        ],
                        'subtotal' => 181500.00,
                    ],
                    [
                        'name' => 'Smart Systems Ltd.',
                        'contactPerson' => 'Mike Chen',
                        'email' => 'mike.chen@smartsystems.com',
                        'phone' => '+63 919 345 6789',
                        'orderItems' => [
                            ['name' => 'Desk Lamps (LED)', 'sku' => 'OFC-002', 'quantity' => 10, 'unitPrice' => 1250.00, 'total' => 12500.00],
                            ['name' => 'Filing Cabinets (4-Drawer)', 'sku' => 'OFC-003', 'quantity' => 5, 'unitPrice' => 4500.00, 'total' => 22500.00],
                            ['name' => 'Computer Monitors (24-inch)', 'sku' => 'TECH-001', 'quantity' => 8, 'unitPrice' => 8500.00, 'total' => 68000.00],
                            ['name' => 'Wireless Keyboards', 'sku' => 'TECH-002', 'quantity' => 10, 'unitPrice' => 1800.00, 'total' => 18000.00],
                        ],
                        'subtotal' => 121000.00,
                    ],
                ],
                'items' => 138,
                'totalAmount' => 474750.00,
                'orderDate' => '2024-11-01',
                'expectedDelivery' => '2024-11-15',
                'status' => 'Approved',
                'createdBy' => 'Juan dela Cruz',
                'approvedBy' => 'Maria Santos',
                'approvedDate' => '2024-11-02',
                'itemDetails' => [
                    ['name' => 'Office Chairs (Executive)', 'sku' => 'OFC-001', 'quantity' => 45, 'unitPrice' => 3500.00, 'total' => 157500.00],
                    ['name' => 'Desk Lamps (LED)', 'sku' => 'OFC-002', 'quantity' => 35, 'unitPrice' => 1250.00, 'total' => 43750.00],
                    ['name' => 'Filing Cabinets (4-Drawer)', 'sku' => 'OFC-003', 'quantity' => 13, 'unitPrice' => 4500.00, 'total' => 58500.00],
                    ['name' => 'Computer Monitors (24-inch)', 'sku' => 'TECH-001', 'quantity' => 20, 'unitPrice' => 8500.00, 'total' => 170000.00],
                    ['name' => 'Wireless Keyboards', 'sku' => 'TECH-002', 'quantity' => 25, 'unitPrice' => 1800.00, 'total' => 45000.00],
                ],
                'notes' => 'Multi-client consolidated order for 3 companies. Items will be distributed per client allocation. Delivery to BGC warehouse. Contact facilities team for loading dock access.',
            ],
            [
                'id' => 2,
                'type' => 'client',
                'poNumber' => 'CPO-2024-002',
                'supplier' => 'Global Enterprises Ltd.',
                'clientName' => 'Multiple Clients (2)',
                'clients' => [
                    [
                        'name' => 'Global Enterprises Ltd.',
                        'contactPerson' => 'Robert Johnson',
                        'email' => 'robert.j@globalent.com',
                        'phone' => '+63 920 456 7890',
                        'orderItems' => [
                            ['name' => 'Conference Tables (8-seater)', 'sku' => 'FURN-001', 'quantity' => 10, 'unitPrice' => 18500.00, 'total' => 185000.00],
                            ['name' => 'Office Partitions (Modular)', 'sku' => 'FURN-002', 'quantity' => 20, 'unitPrice' => 2700.00, 'total' => 54000.00],
                            ['name' => 'Executive Desks', 'sku' => 'FURN-003', 'quantity' => 6, 'unitPrice' => 12500.00, 'total' => 75000.00],
                        ],
                        'subtotal' => 314000.00,
                    ],
                    [
                        'name' => 'Enterprise Solutions Inc.',
                        'contactPerson' => 'Lisa Wong',
                        'email' => 'lisa.wong@entsolutions.com',
                        'phone' => '+63 921 567 8901',
                        'orderItems' => [
                            ['name' => 'Conference Tables (8-seater)', 'sku' => 'FURN-001', 'quantity' => 5, 'unitPrice' => 18500.00, 'total' => 92500.00],
                            ['name' => 'Office Partitions (Modular)', 'sku' => 'FURN-002', 'quantity' => 10, 'unitPrice' => 2700.00, 'total' => 27000.00],
                            ['name' => 'Executive Desks', 'sku' => 'FURN-003', 'quantity' => 4, 'unitPrice' => 12500.00, 'total' => 50000.00],
                            ['name' => 'Visitor Chairs (Set of 4)', 'sku' => 'FURN-004', 'quantity' => 20, 'unitPrice' => 3750.00, 'total' => 75000.00],
                        ],
                        'subtotal' => 244500.00,
                    ],
                ],
                'items' => 75,
                'totalAmount' => 558500.00,
                'orderDate' => '2024-11-03',
                'expectedDelivery' => '2024-11-20',
                'status' => 'Pending Approval',
                'createdBy' => 'Pedro Reyes',
                'itemDetails' => [
                    ['name' => 'Conference Tables (8-seater)', 'sku' => 'FURN-001', 'quantity' => 15, 'unitPrice' => 18500.00, 'total' => 277500.00],
                    ['name' => 'Office Partitions (Modular)', 'sku' => 'FURN-002', 'quantity' => 30, 'unitPrice' => 2700.00, 'total' => 81000.00],
                    ['name' => 'Executive Desks', 'sku' => 'FURN-003', 'quantity' => 10, 'unitPrice' => 12500.00, 'total' => 125000.00],
                    ['name' => 'Visitor Chairs (Set of 4)', 'sku' => 'FURN-004', 'quantity' => 20, 'unitPrice' => 3750.00, 'total' => 75000.00],
                ],
                'notes' => 'Multi-client consolidated order for 2 companies. Items distributed per client requirements. Awaiting approval from procurement manager. Installation included in price.',
            ],
            [
                'id' => 3,
                'type' => 'client',
                'poNumber' => 'CPO-2024-003',
                'supplier' => 'Metro Trading Co.',
                'clientName' => 'Metro Trading Co.',
                'items' => 6,
                'totalAmount' => 94750.00,
                'orderDate' => '2024-10-28',
                'expectedDelivery' => '2024-11-10',
                'status' => 'Received',
                'createdBy' => 'Ana Garcia',
                'approvedBy' => 'Roberto Cruz',
                'approvedDate' => '2024-10-29',
                'itemDetails' => [
                    ['name' => 'Notebooks A4 (200 pages)', 'sku' => 'SUP-001', 'quantity' => 200, 'unitPrice' => 85.00, 'total' => 17000.00],
                    ['name' => 'Ballpoint Pens (Blue)', 'sku' => 'SUP-002', 'quantity' => 500, 'unitPrice' => 25.00, 'total' => 12500.00],
                    ['name' => 'Folders (Plastic)', 'sku' => 'SUP-003', 'quantity' => 100, 'unitPrice' => 150.00, 'total' => 15000.00],
                    ['name' => 'Staplers (Heavy Duty)', 'sku' => 'SUP-004', 'quantity' => 50, 'unitPrice' => 450.00, 'total' => 22500.00],
                    ['name' => 'Paper Clips (Box of 100)', 'sku' => 'SUP-005', 'quantity' => 200, 'unitPrice' => 75.00, 'total' => 15000.00],
                    ['name' => 'Whiteboard Markers (Set)', 'sku' => 'SUP-006', 'quantity' => 75, 'unitPrice' => 175.00, 'total' => 13125.00],
                ],
                'notes' => 'Received in full on 2024-11-08. Items distributed to all departments. Quality inspection passed. Invoice paid.',
            ],
            // Supplier POs
            [
                'id' => 4,
                'type' => 'supplier',
                'poNumber' => 'SPO-2024-001',
                'supplier' => 'Multiple Suppliers (2)',
                'suppliers' => [
                    [
                        'name' => 'Acme Supply Co.',
                        'contactPerson' => 'David Martinez',
                        'email' => 'david.m@acmesupply.com',
                        'phone' => '+63 922 678 9012',
                        'orderItems' => [
                            ['name' => 'Steel Beams (6m)', 'sku' => 'STL-001', 'quantity' => 50, 'received' => 0, 'unitPrice' => 2500.00, 'total' => 125000.00],
                            ['name' => 'Aluminum Sheets', 'sku' => 'ALU-001', 'quantity' => 80, 'received' => 0, 'unitPrice' => 750.00, 'total' => 60000.00],
                        ],
                        'subtotal' => 185000.00,
                    ],
                    [
                        'name' => 'Premium Parts Inc.',
                        'contactPerson' => 'Emily Davis',
                        'email' => 'emily.d@premiumparts.com',
                        'phone' => '+63 923 789 0123',
                        'orderItems' => [
                            ['name' => 'Fasteners Kit (Industrial)', 'sku' => 'FST-001', 'quantity' => 100, 'received' => 0, 'unitPrice' => 450.00, 'total' => 45000.00],
                            ['name' => 'Welding Supplies', 'sku' => 'WLD-001', 'quantity' => 30, 'received' => 0, 'unitPrice' => 850.00, 'total' => 25500.00],
                        ],
                        'subtotal' => 70500.00,
                    ],
                ],
                'items' => 260,
                'totalAmount' => 255500.00,
                'totalQuantity' => 260,
                'totalReceived' => 0,
                'orderDate' => '2024-11-04',
                'expectedDelivery' => '2024-11-18',
                'status' => 'Ordered',
                'createdBy' => 'Jennifer Reyes',
                'approvedBy' => 'Juan dela Cruz',
                'approvedDate' => '2024-11-05',
                'itemDetails' => [
                    ['name' => 'Warehouse Shelving Units', 'sku' => 'WHS-001', 'quantity' => 50, 'received' => 0, 'unitPrice' => 2500.00, 'total' => 125000.00],
                    ['name' => 'Pallet Jacks', 'sku' => 'WHS-002', 'quantity' => 10, 'received' => 0, 'unitPrice' => 4500.00, 'total' => 45000.00],
                    ['name' => 'Storage Bins (Large)', 'sku' => 'WHS-003', 'quantity' => 100, 'received' => 0, 'unitPrice' => 350.00, 'total' => 35000.00],
                    ['name' => 'Safety Equipment Set', 'sku' => 'SAF-001', 'quantity' => 50, 'received' => 0, 'unitPrice' => 600.00, 'total' => 30000.00],
                    ['name' => 'Loading Ramps', 'sku' => 'WHS-004', 'quantity' => 20, 'received' => 0, 'unitPrice' => 500.00, 'total' => 10000.00],
                ],
                'notes' => 'Order confirmed with supplier. Tracking: TRK-ACM-2024-001. Expected delivery November 18. Warehouse team notified.',
            ],
            [
                'id' => 5,
                'type' => 'supplier',
                'poNumber' => 'SPO-2024-002',
                'supplier' => 'Multiple Suppliers (3)',
                'suppliers' => [
                    [
                        'name' => 'Industrial Parts Inc.',
                        'contactPerson' => 'Tom Wilson',
                        'email' => 'tom.w@industrialparts.com',
                        'phone' => '+63 924 890 1234',
                        'orderItems' => [
                            ['name' => 'Heavy Duty Shelving Units', 'sku' => 'IND-001', 'quantity' => 25, 'received' => 25, 'unitPrice' => 1800.00, 'total' => 45000.00],
                            ['name' => 'Industrial Carts', 'sku' => 'IND-002', 'quantity' => 35, 'received' => 30, 'unitPrice' => 950.00, 'total' => 33250.00],
                        ],
                        'subtotal' => 78250.00,
                    ],
                    [
                        'name' => 'Quality Hardware Co.',
                        'contactPerson' => 'Jessica Brown',
                        'email' => 'jessica.b@qualityhardware.com',
                        'phone' => '+63 925 901 2345',
                        'orderItems' => [
                            ['name' => 'Heavy Duty Shelving Units', 'sku' => 'IND-001', 'quantity' => 15, 'received' => 0, 'unitPrice' => 1800.00, 'total' => 27000.00],
                            ['name' => 'Tool Cabinets', 'sku' => 'IND-003', 'quantity' => 30, 'received' => 20, 'unitPrice' => 650.00, 'total' => 19500.00],
                            ['name' => 'Work Benches', 'sku' => 'IND-004', 'quantity' => 12, 'received' => 8, 'unitPrice' => 375.00, 'total' => 4500.00],
                        ],
                        'subtotal' => 51000.00,
                    ],
                    [
                        'name' => 'Steel Solutions Ltd.',
                        'contactPerson' => 'Andrew Kim',
                        'email' => 'andrew.k@steelsolutions.com',
                        'phone' => '+63 926 012 3456',
                        'orderItems' => [
                            ['name' => 'Industrial Carts', 'sku' => 'IND-002', 'quantity' => 25, 'received' => 10, 'unitPrice' => 950.00, 'total' => 23750.00],
                            ['name' => 'Work Benches', 'sku' => 'IND-004', 'quantity' => 8, 'received' => 2, 'unitPrice' => 375.00, 'total' => 3000.00],
                        ],
                        'subtotal' => 26750.00,
                    ],
                ],
                'items' => 150,
                'totalAmount' => 156000.00,
                'totalQuantity' => 150,
                'totalReceived' => 95,
                'orderDate' => '2024-11-05',
                'expectedDelivery' => '2024-11-22',
                'status' => 'Partial',
                'createdBy' => 'Carlos Mendoza',
                'itemDetails' => [
                    ['name' => 'Heavy Duty Shelving Units', 'sku' => 'IND-001', 'quantity' => 40, 'received' => 25, 'unitPrice' => 1800.00, 'total' => 72000.00],
                    ['name' => 'Industrial Carts', 'sku' => 'IND-002', 'quantity' => 60, 'received' => 40, 'unitPrice' => 950.00, 'total' => 57000.00],
                    ['name' => 'Tool Cabinets', 'sku' => 'IND-003', 'quantity' => 30, 'received' => 20, 'unitPrice' => 650.00, 'total' => 19500.00],
                    ['name' => 'Work Benches', 'sku' => 'IND-004', 'quantity' => 20, 'received' => 10, 'unitPrice' => 375.00, 'total' => 7500.00],
                ],
                'notes' => 'Multi-supplier consolidated order from 3 suppliers. Partial delivery received (95/150 items). Industrial Parts: Complete, Quality Hardware: Partial, Steel Solutions: Partial.',
            ],
            [
                'id' => 6,
                'type' => 'supplier',
                'poNumber' => 'SPO-2024-003',
                'supplier' => 'Office Supplies Direct',
                'items' => 3,
                'totalAmount' => 78600.00,
                'totalQuantity' => 300,
                'totalReceived' => 300,
                'orderDate' => '2024-10-25',
                'expectedDelivery' => '2024-11-08',
                'status' => 'Received',
                'createdBy' => 'Maria Santos',
                'itemDetails' => [
                    ['name' => 'Copy Paper A4 (Reams)', 'sku' => 'PPR-001', 'quantity' => 200, 'received' => 200, 'unitPrice' => 285.00, 'total' => 57000.00],
                    ['name' => 'Printer Toner Cartridges', 'sku' => 'TNR-001', 'quantity' => 80, 'received' => 80, 'unitPrice' => 220.00, 'total' => 17600.00],
                    ['name' => 'Desk Organizers', 'sku' => 'ORG-001', 'quantity' => 20, 'received' => 20, 'unitPrice' => 200.00, 'total' => 4000.00],
                ],
                'notes' => 'Completed and stocked. All items received in excellent condition. Invoice processed and paid.',
            ],
            [
                'id' => 7,
                'type' => 'supplier',
                'poNumber' => 'SPO-2024-004',
                'supplier' => 'Tech Hardware Corp.',
                'items' => 6,
                'totalAmount' => 520000.00,
                'totalQuantity' => 195,
                'totalReceived' => 150,
                'orderDate' => '2024-11-10',
                'expectedDelivery' => '2024-11-25',
                'status' => 'Partial',
                'createdBy' => 'Robert Chen',
                'itemDetails' => [
                    ['name' => 'Desktop Computers (i7)', 'sku' => 'PC-001', 'quantity' => 30, 'received' => 30, 'unitPrice' => 45000.00, 'total' => 135000.00],
                    ['name' => '27-inch Monitors', 'sku' => 'MON-001', 'quantity' => 50, 'received' => 50, 'unitPrice' => 12500.00, 'total' => 625000.00],
                    ['name' => 'Mechanical Keyboards', 'sku' => 'KEY-001', 'quantity' => 50, 'received' => 35, 'unitPrice' => 3500.00, 'total' => 175000.00],
                    ['name' => 'Wireless Mouse', 'sku' => 'MS-001', 'quantity' => 50, 'received' => 25, 'unitPrice' => 1200.00, 'total' => 60000.00],
                    ['name' => 'USB Hubs', 'sku' => 'USB-001', 'quantity' => 10, 'received' => 10, 'unitPrice' => 850.00, 'total' => 8500.00],
                    ['name' => 'Laptop Stands', 'sku' => 'ACC-001', 'quantity' => 5, 'received' => 0, 'unitPrice' => 650.00, 'total' => 3250.00],
                ],
                'notes' => 'Partial shipment received. Remaining items (15 keyboards, 25 mice, 5 stands) arriving November 23. Setup in progress.',
            ],
            [
                'id' => 8,
                'type' => 'client',
                'poNumber' => 'CPO-2024-004',
                'supplier' => 'Premium Interiors Ltd.',
                'clientName' => 'Premium Interiors Ltd.',
                'items' => 3,
                'totalAmount' => 325000.00,
                'orderDate' => '2024-11-12',
                'expectedDelivery' => '2024-11-28',
                'status' => 'Ordered',
                'createdBy' => 'Michelle Tan',
                'approvedBy' => 'Juan dela Cruz',
                'approvedDate' => '2024-11-13',
                'itemDetails' => [
                    ['name' => 'Reception Desk (Custom)', 'sku' => 'CUST-001', 'quantity' => 1, 'unitPrice' => 125000.00, 'total' => 125000.00],
                    ['name' => 'Lounge Chairs (Premium)', 'sku' => 'PREM-001', 'quantity' => 20, 'unitPrice' => 8500.00, 'total' => 170000.00],
                    ['name' => 'Coffee Tables (Modern)', 'sku' => 'PREM-002', 'quantity' => 6, 'unitPrice' => 5000.00, 'total' => 30000.00],
                ],
                'notes' => 'Custom order for new reception area. 30% deposit paid. Balance due on delivery. White glove delivery service included.',
            ],
        ];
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

        return Inertia::render('PurchaseOrders/Create', [
            'inventoryItems' => $inventoryItems,
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'po_number' => 'required|unique:client_purchase_orders',
            'status' => 'required|in:pending,ordered,received,cancelled',
            'expected_delivery_date' => 'required|date',
            'clients' => 'required|array|min:1',
            'clients.*.client_name' => 'required|string|max:255',
            'clients.*.client_po_number' => 'nullable|string|max:100',
            'clients.*.items' => 'required|array|min:1',
            'clients.*.items.*.inventory_id' => 'required|exists:inventories,id',
            'clients.*.items.*.quantity' => 'required|integer|min:1',
            'clients.*.items.*.quantity_to_receive' => 'required|integer|min:1',
            'clients.*.items.*.unit_price' => 'required|numeric|min:0',
        ]);

        DB::transaction(function () use ($validated) {
            $po = ClientPurchaseOrder::create([
                'po_number' => $validated['po_number'],
                'status' => $validated['status'],
                'expected_delivery_date' => $validated['expected_delivery_date'],
            ]);

            foreach ($validated['clients'] as $clientData) {
                $client = ClientPurchaseOrderClient::create([
                    'client_purchase_order_id' => $po->id,
                    'client_name' => $clientData['client_name'],
                    'client_po_number' => $clientData['client_po_number'] ?? null,
                ]);

                foreach ($clientData['items'] as $itemData) {
                    $inventory = Inventory::find($itemData['inventory_id']);
                    
                    ClientPurchaseOrderItem::create([
                        'client_purchase_order_client_id' => $client->id,
                        'inventory_id' => $itemData['inventory_id'],
                        'quantity' => $itemData['quantity'],
                        'quantity_on_hand' => $inventory->quantity,
                        'quantity_to_receive' => $itemData['quantity_to_receive'],
                        'unit_price' => $itemData['unit_price'],
                        'total' => $itemData['quantity'] * $itemData['unit_price'],
                    ]);

                    // Allocate inventory for this client order
                    $inventory->increment('allocated_quantity', $itemData['quantity_to_receive']);
                }
            }
        });

        return redirect()->route('purchase-orders.index')
            ->with('success', 'Purchase order created successfully.');
    }

    /**
     * Display the specified resource.
     */
    public function show(ClientPurchaseOrder $purchaseOrder)
    {
        $purchaseOrder->load(['clients.items.inventory.location']);

        return Inertia::render('PurchaseOrders/Show', [
            'purchaseOrder' => $purchaseOrder,
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, ClientPurchaseOrder $purchaseOrder)
    {
        $validated = $request->validate([
            'status' => 'required|in:pending,ordered,received,cancelled',
            'expected_delivery_date' => 'required|date',
        ]);

        $purchaseOrder->update($validated);

        return redirect()->back()->with('success', 'Purchase order updated successfully.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(ClientPurchaseOrder $purchaseOrder)
    {
        DB::transaction(function () use ($purchaseOrder) {
            // Deallocate inventory
            foreach ($purchaseOrder->clients as $client) {
                foreach ($client->items as $item) {
                    $inventory = $item->inventory;
                    $inventory->decrement('allocated_quantity', $item->quantity_to_receive);
                }
            }

            $purchaseOrder->delete();
        });

        return redirect()->back()->with('success', 'Purchase order deleted successfully.');
    }
}

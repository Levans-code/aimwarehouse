<?php

namespace App\Http\Controllers;

use App\Models\Delivery;
use App\Models\DeliveryPullout;
use App\Models\DeliveryService;
use App\Models\DeliveryRehab;
use App\Models\DeliveryOpenDr;
use App\Models\ClientPurchaseOrder;
use App\Models\SupplierPurchaseOrder;
use Illuminate\Http\Request;
use Inertia\Inertia;

class UnifiedDeliveryController extends Controller
{
    /**
     * Display unified view of all delivery types (Excel sheets)
     */
    public function index(Request $request)
    {
        $sheetType = $request->query('sheet', 'odoo_rr'); // odoo_rr, pullout, services, rehab, open_dr
        $status = $request->query('status');
        $search = $request->query('search');

        // Get data based on sheet type
        $deliveries = [];
        switch ($sheetType) {
            case 'pullout':
                $deliveries = $this->getPulloutDeliveries($status, $search);
                break;
            case 'services':
                $deliveries = $this->getServiceDeliveries($status, $search);
                break;
            case 'rehab':
                $deliveries = $this->getRehabDeliveries($status, $search);
                break;
            case 'open_dr':
                $deliveries = $this->getOpenDrDeliveries($status, $search);
                break;
            default: // odoo_rr
                $deliveries = $this->getOdooRrDeliveries($status, $search);
        }

        // Calculate stats for all sheets
        $stats = [
            'odoo_rr' => Delivery::count(),
            'pullout' => DeliveryPullout::count(),
            'services' => DeliveryService::count(),
            'rehab' => DeliveryRehab::count(),
            'open_dr' => DeliveryOpenDr::count(),
            'total' => Delivery::count() + DeliveryPullout::count() + DeliveryService::count() + DeliveryRehab::count() + DeliveryOpenDr::count(),
        ];

        return Inertia::render('Deliveries/Unified', [
            'deliveries' => $deliveries,
            'stats' => $stats,
            'filters' => [
                'sheet' => $sheetType,
                'status' => $status,
                'search' => $search,
            ],
        ]);

        /* 
        // To use real database data instead of sample data, uncomment this section:
        $query = Delivery::with([
            'clientPurchaseOrder',
            'supplierPurchaseOrder',
        ])->orderBy('delivery_date', 'desc');

        if ($type === 'incoming') {
            $query->incoming();
        } elseif ($type === 'outgoing') {
            $query->outgoing();
        }

        if ($status) {
            $query->where('status', $status);
        }

        $deliveries = $query->get()->map(function ($delivery) {
            $poNumber = null;
            $poId = null;
            
            if ($delivery->delivery_type === 'outgoing' && $delivery->clientPurchaseOrder) {
                $poNumber = $delivery->clientPurchaseOrder->po_number;
                $poId = $delivery->clientPurchaseOrder->id;
            } elseif ($delivery->delivery_type === 'incoming' && $delivery->supplierPurchaseOrder) {
                $poNumber = $delivery->supplierPurchaseOrder->po_number;
                $poId = $delivery->supplierPurchaseOrder->id;
            }

            return [
                'id' => $delivery->id,
                'order_number' => $delivery->order_number,
                'delivery_type' => $delivery->delivery_type,
                'party_name' => $delivery->party_name ?? $delivery->customer_name,
                'status' => $delivery->status,
                'delivery_date' => $delivery->delivery_date,
                'actual_delivery_date' => $delivery->actual_delivery_date,
                'customer_address' => $delivery->customer_address,
                'driver_name' => $delivery->driver_name,
                'vehicle_number' => $delivery->vehicle_number,
                'items' => $delivery->items,
                'notes' => $delivery->notes,
                'po_number' => $poNumber,
                'po_id' => $poId,
                'created_at' => $delivery->created_at,
            ];
        });
        */
    }

    /**
     * Store a new delivery (incoming or outgoing)
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'delivery_type' => 'required|in:incoming,outgoing',
            'order_number' => 'required|string|unique:deliveries',
            'client_purchase_order_id' => 'nullable|exists:client_purchase_orders,id',
            'supplier_purchase_order_id' => 'nullable|exists:supplier_purchase_orders,id',
            'party_name' => 'required|string|max:255',
            'delivery_date' => 'required|date',
            'customer_address' => 'required|string',
            'latitude' => 'nullable|numeric',
            'longitude' => 'nullable|numeric',
            'driver_name' => 'nullable|string|max:255',
            'vehicle_number' => 'nullable|string|max:50',
            'items' => 'nullable|array',
            'notes' => 'nullable|string',
            'status' => 'required|in:pending,in_transit,delivered,cancelled',
        ]);

        $delivery = Delivery::create($validated);

        return redirect()->back()->with('success', 'Delivery created successfully.');
    }

    /**
     * Update delivery status
     * When status becomes 'delivered', update inventory accordingly
     */
    public function updateStatus(Request $request, Delivery $delivery)
    {
        $validated = $request->validate([
            'status' => 'required|in:pending,in_transit,delivered,cancelled',
            'actual_delivery_date' => 'nullable|date',
            'items' => 'nullable|array', // Array of items with quantities
            'items.*.inventory_id' => 'nullable|exists:inventories,id',
            'items.*.quantity' => 'nullable|integer|min:1',
        ]);

        $oldStatus = $delivery->status;
        $newStatus = $validated['status'];

        \Illuminate\Support\Facades\DB::transaction(function () use ($delivery, $validated, $oldStatus, $newStatus) {
            // If marking as delivered, update inventory
            if ($newStatus === 'delivered' && $oldStatus !== 'delivered') {
                if ($delivery->delivery_type === 'outgoing' && $delivery->client_purchase_order_id) {
                    // Outgoing delivery - decrement stock and allocated_quantity
                    $this->handleClientDelivery($delivery, $validated['items'] ?? []);
                } elseif ($delivery->delivery_type === 'incoming' && $delivery->supplier_purchase_order_id) {
                    // Incoming delivery - this is handled via SupplierPurchaseOrderController::receive
                    // But we can also handle it here if items are provided
                    $this->handleSupplierDelivery($delivery, $validated['items'] ?? []);
                }
            }

            $delivery->update([
                'status' => $newStatus,
                'actual_delivery_date' => $validated['actual_delivery_date'] ?? ($newStatus === 'delivered' ? now() : $delivery->actual_delivery_date),
            ]);
        });

        return redirect()->back()->with('success', 'Delivery status updated successfully.');
    }

    /**
     * Handle client delivery - decrement stock and allocated_quantity
     */
    private function handleClientDelivery(Delivery $delivery, array $items)
    {
        $clientPO = $delivery->clientPurchaseOrder;
        
        if (!$clientPO) {
            return;
        }

        // If specific items provided, use those
        if (!empty($items)) {
            foreach ($items as $itemData) {
                if (isset($itemData['inventory_id']) && isset($itemData['quantity'])) {
                    $inventory = \App\Models\Inventory::find($itemData['inventory_id']);
                    if ($inventory) {
                        $quantity = $itemData['quantity'];
                        $inventory->decrement('quantity', $quantity);
                        $inventory->decrement('allocated_quantity', $quantity);
                    }
                }
            }
        } else {
            // Otherwise, use all items from the client PO
            foreach ($clientPO->clients as $client) {
                foreach ($client->items as $poItem) {
                    $inventory = $poItem->inventory;
                    $quantity = $poItem->quantity;
                    
                    // Decrement stock and allocated quantity
                    $inventory->decrement('quantity', $quantity);
                    $inventory->decrement('allocated_quantity', $quantity);
                }
            }
        }
    }

    /**
     * Handle supplier delivery - increment stock and decrement incoming_quantity
     */
    private function handleSupplierDelivery(Delivery $delivery, array $items)
    {
        $supplierPO = $delivery->supplierPurchaseOrder;
        
        if (!$supplierPO) {
            return;
        }

        // If specific items provided, use those
        if (!empty($items)) {
            foreach ($items as $itemData) {
                if (isset($itemData['inventory_id']) && isset($itemData['quantity'])) {
                    $inventory = \App\Models\Inventory::find($itemData['inventory_id']);
                    if ($inventory) {
                        $quantity = $itemData['quantity'];
                        $inventory->increment('quantity', $quantity);
                        $inventory->decrement('incoming_quantity', $quantity);
                    }
                }
            }
        }
    }

    /**
     * Delete delivery
     */
    public function destroy(Delivery $delivery)
    {
        $delivery->delete();
        return redirect()->back()->with('success', 'Delivery deleted successfully.');
    }

    /**
     * Generate comprehensive sample deliveries data
     */
    private function getSampleDeliveries(): array
    {
        return [
            // Outgoing Deliveries (Client Orders)
            [
                'id' => 1,
                'delivery_type' => 'outgoing',
                'deliveryNumber' => 'DEL-OUT-2024-001',
                'po_number' => 'CPO-2024-001',
                'party_name' => 'Multiple Clients (3)',
                'clients' => [
                    [
                        'name' => 'Tech Solutions Inc.',
                        'contactPerson' => 'John Smith',
                        'email' => 'john.smith@techsolutions.com',
                        'phone' => '+63 917 123 4567',
                        'address' => 'BGC, Taguig City, Metro Manila',
                        'deliveryItems' => [
                            ['name' => 'Office Chairs (Executive)', 'sku' => 'OFC-001', 'quantity' => 30, 'delivered' => 30],
                            ['name' => 'Desk Lamps (LED)', 'sku' => 'OFC-002', 'quantity' => 25, 'delivered' => 25],
                            ['name' => 'Filing Cabinets (4-Drawer)', 'sku' => 'OFC-003', 'quantity' => 8, 'delivered' => 8],
                        ],
                        'totalItems' => 63,
                    ],
                    [
                        'name' => 'Digital Innovations Corp.',
                        'contactPerson' => 'Sarah Lee',
                        'email' => 'sarah.lee@digitalinnovations.com',
                        'phone' => '+63 918 234 5678',
                        'address' => 'Makati CBD, Metro Manila',
                        'deliveryItems' => [
                            ['name' => 'Office Chairs (Executive)', 'sku' => 'OFC-001', 'quantity' => 15, 'delivered' => 15],
                            ['name' => 'Computer Monitors (24-inch)', 'sku' => 'TECH-001', 'quantity' => 12, 'delivered' => 12],
                            ['name' => 'Wireless Keyboards', 'sku' => 'TECH-002', 'quantity' => 15, 'delivered' => 15],
                        ],
                        'totalItems' => 42,
                    ],
                    [
                        'name' => 'Smart Systems Ltd.',
                        'contactPerson' => 'Mike Chen',
                        'email' => 'mike.chen@smartsystems.com',
                        'phone' => '+63 919 345 6789',
                        'address' => 'Ortigas Center, Pasig City',
                        'deliveryItems' => [
                            ['name' => 'Desk Lamps (LED)', 'sku' => 'OFC-002', 'quantity' => 10, 'delivered' => 10],
                            ['name' => 'Filing Cabinets (4-Drawer)', 'sku' => 'OFC-003', 'quantity' => 5, 'delivered' => 5],
                            ['name' => 'Computer Monitors (24-inch)', 'sku' => 'TECH-001', 'quantity' => 8, 'delivered' => 8],
                            ['name' => 'Wireless Keyboards', 'sku' => 'TECH-002', 'quantity' => 10, 'delivered' => 10],
                        ],
                        'totalItems' => 33,
                    ],
                ],
                'totalItems' => 138,
                'status' => 'Delivered',
                'delivery_date' => '2024-11-15',
                'actual_delivery_date' => '2024-11-15',
                'driver_name' => 'Mario Santos',
                'vehicle_number' => 'ABC-1234',
                'notes' => 'Multi-client delivery completed successfully. All items delivered to respective locations. Signed delivery receipts received from all clients.',
                'created_at' => '2024-11-10',
            ],
            [
                'id' => 2,
                'delivery_type' => 'outgoing',
                'deliveryNumber' => 'DEL-OUT-2024-002',
                'po_number' => 'CPO-2024-002',
                'party_name' => 'Multiple Clients (2)',
                'clients' => [
                    [
                        'name' => 'Global Enterprises Ltd.',
                        'contactPerson' => 'Robert Johnson',
                        'email' => 'robert.j@globalent.com',
                        'phone' => '+63 920 456 7890',
                        'address' => 'Alabang, Muntinlupa City',
                        'deliveryItems' => [
                            ['name' => 'Conference Tables (8-seater)', 'sku' => 'FURN-001', 'quantity' => 10, 'delivered' => 8],
                            ['name' => 'Office Partitions (Modular)', 'sku' => 'FURN-002', 'quantity' => 20, 'delivered' => 18],
                            ['name' => 'Executive Desks', 'sku' => 'FURN-003', 'quantity' => 6, 'delivered' => 6],
                        ],
                        'totalItems' => 32,
                    ],
                    [
                        'name' => 'Enterprise Solutions Inc.',
                        'contactPerson' => 'Lisa Wong',
                        'email' => 'lisa.wong@entsolutions.com',
                        'phone' => '+63 921 567 8901',
                        'address' => 'Quezon City',
                        'deliveryItems' => [
                            ['name' => 'Conference Tables (8-seater)', 'sku' => 'FURN-001', 'quantity' => 5, 'delivered' => 0],
                            ['name' => 'Office Partitions (Modular)', 'sku' => 'FURN-002', 'quantity' => 10, 'delivered' => 0],
                            ['name' => 'Executive Desks', 'sku' => 'FURN-003', 'quantity' => 4, 'delivered' => 0],
                            ['name' => 'Visitor Chairs (Set of 4)', 'sku' => 'FURN-004', 'quantity' => 20, 'delivered' => 0],
                        ],
                        'totalItems' => 0,
                    ],
                ],
                'totalItems' => 32,
                'status' => 'In Transit',
                'delivery_date' => '2024-11-20',
                'driver_name' => 'Jose Reyes',
                'vehicle_number' => 'XYZ-5678',
                'notes' => 'Partial delivery - First client completed, second client scheduled for tomorrow. Items in transit.',
                'created_at' => '2024-11-18',
            ],
            [
                'id' => 3,
                'delivery_type' => 'outgoing',
                'deliveryNumber' => 'DEL-OUT-2024-003',
                'po_number' => 'CPO-2024-003',
                'party_name' => 'Metro Trading Co.',
                'clients' => [
                    [
                        'name' => 'Metro Trading Co.',
                        'contactPerson' => 'Carlos Rodriguez',
                        'email' => 'carlos.r@metrotrading.com',
                        'phone' => '+63 922 678 9012',
                        'address' => 'Manila Bay Area',
                        'deliveryItems' => [
                            ['name' => 'Notebooks A4 (200 pages)', 'sku' => 'SUP-001', 'quantity' => 200, 'delivered' => 0],
                            ['name' => 'Ballpoint Pens (Blue)', 'sku' => 'SUP-002', 'quantity' => 500, 'delivered' => 0],
                            ['name' => 'Folders (Plastic)', 'sku' => 'SUP-003', 'quantity' => 100, 'delivered' => 0],
                            ['name' => 'Staplers (Heavy Duty)', 'sku' => 'SUP-004', 'quantity' => 50, 'delivered' => 0],
                            ['name' => 'Paper Clips (Box of 100)', 'sku' => 'SUP-005', 'quantity' => 200, 'delivered' => 0],
                            ['name' => 'Whiteboard Markers (Set)', 'sku' => 'SUP-006', 'quantity' => 75, 'delivered' => 0],
                        ],
                        'totalItems' => 0,
                    ],
                ],
                'totalItems' => 0,
                'status' => 'Pending',
                'delivery_date' => '2024-11-25',
                'driver_name' => 'TBD',
                'vehicle_number' => 'TBD',
                'notes' => 'Awaiting pickup from warehouse. Customer confirmed delivery date.',
                'created_at' => '2024-11-19',
            ],
            
            // Incoming Deliveries (Supplier Receipts)
            [
                'id' => 4,
                'delivery_type' => 'incoming',
                'deliveryNumber' => 'DEL-IN-2024-001',
                'po_number' => 'SPO-2024-001',
                'party_name' => 'Multiple Suppliers (2)',
                'suppliers' => [
                    [
                        'name' => 'Acme Supply Co.',
                        'contactPerson' => 'David Martinez',
                        'email' => 'david.m@acmesupply.com',
                        'phone' => '+63 922 678 9012',
                        'address' => 'Valenzuela Industrial Park',
                        'deliveryItems' => [
                            ['name' => 'Steel Beams (6m)', 'sku' => 'STL-001', 'quantity' => 50, 'received' => 0],
                            ['name' => 'Aluminum Sheets', 'sku' => 'ALU-001', 'quantity' => 80, 'received' => 0],
                        ],
                        'totalItems' => 0,
                    ],
                    [
                        'name' => 'Premium Parts Inc.',
                        'contactPerson' => 'Emily Davis',
                        'email' => 'emily.d@premiumparts.com',
                        'phone' => '+63 923 789 0123',
                        'address' => 'Cavite Export Processing Zone',
                        'deliveryItems' => [
                            ['name' => 'Fasteners Kit (Industrial)', 'sku' => 'FST-001', 'quantity' => 100, 'received' => 0],
                            ['name' => 'Welding Supplies', 'sku' => 'WLD-001', 'quantity' => 30, 'received' => 0],
                        ],
                        'totalItems' => 0,
                    ],
                ],
                'totalItems' => 0,
                'status' => 'Pending',
                'delivery_date' => '2024-11-18',
                'driver_name' => 'Supplier Delivery',
                'vehicle_number' => 'Supplier Vehicle',
                'notes' => 'Awaiting delivery from multiple suppliers. Expected arrival time: 2:00 PM.',
                'created_at' => '2024-11-15',
            ],
            [
                'id' => 5,
                'delivery_type' => 'incoming',
                'deliveryNumber' => 'DEL-IN-2024-002',
                'po_number' => 'SPO-2024-002',
                'party_name' => 'Multiple Suppliers (3)',
                'suppliers' => [
                    [
                        'name' => 'Industrial Parts Inc.',
                        'contactPerson' => 'Tom Wilson',
                        'email' => 'tom.w@industrialparts.com',
                        'phone' => '+63 924 890 1234',
                        'address' => 'Laguna Technopark',
                        'deliveryItems' => [
                            ['name' => 'Heavy Duty Shelving Units', 'sku' => 'IND-001', 'quantity' => 25, 'received' => 25],
                            ['name' => 'Industrial Carts', 'sku' => 'IND-002', 'quantity' => 35, 'received' => 30],
                        ],
                        'totalItems' => 55,
                    ],
                    [
                        'name' => 'Quality Hardware Co.',
                        'contactPerson' => 'Jessica Brown',
                        'email' => 'jessica.b@qualityhardware.com',
                        'phone' => '+63 925 901 2345',
                        'address' => 'Batangas Industrial Zone',
                        'deliveryItems' => [
                            ['name' => 'Heavy Duty Shelving Units', 'sku' => 'IND-001', 'quantity' => 15, 'received' => 0],
                            ['name' => 'Tool Cabinets', 'sku' => 'IND-003', 'quantity' => 30, 'received' => 20],
                            ['name' => 'Work Benches', 'sku' => 'IND-004', 'quantity' => 12, 'received' => 8],
                        ],
                        'totalItems' => 28,
                    ],
                    [
                        'name' => 'Steel Solutions Ltd.',
                        'contactPerson' => 'Andrew Kim',
                        'email' => 'andrew.k@steelsolutions.com',
                        'phone' => '+63 926 012 3456',
                        'address' => 'Pampanga Economic Zone',
                        'deliveryItems' => [
                            ['name' => 'Industrial Carts', 'sku' => 'IND-002', 'quantity' => 25, 'received' => 10],
                            ['name' => 'Work Benches', 'sku' => 'IND-004', 'quantity' => 8, 'received' => 2],
                        ],
                        'totalItems' => 12,
                    ],
                ],
                'totalItems' => 95,
                'status' => 'In Transit',
                'delivery_date' => '2024-11-22',
                'driver_name' => 'Multiple Suppliers',
                'vehicle_number' => 'Various',
                'notes' => 'Partial receipts from multiple suppliers. Industrial Parts: Complete. Quality Hardware: Partial. Steel Solutions: In Transit.',
                'created_at' => '2024-11-16',
            ],
            [
                'id' => 6,
                'delivery_type' => 'incoming',
                'deliveryNumber' => 'DEL-IN-2024-003',
                'po_number' => 'SPO-2024-003',
                'party_name' => 'Office Supplies Direct',
                'suppliers' => [
                    [
                        'name' => 'Office Supplies Direct',
                        'contactPerson' => 'Patricia Gomez',
                        'email' => 'patricia.g@officesupplies.com',
                        'phone' => '+63 927 123 4567',
                        'address' => 'Mandaluyong Business District',
                        'deliveryItems' => [
                            ['name' => 'Copy Paper A4 (Reams)', 'sku' => 'PPR-001', 'quantity' => 200, 'received' => 200],
                            ['name' => 'Printer Toner Cartridges', 'sku' => 'TNR-001', 'quantity' => 80, 'received' => 80],
                            ['name' => 'Desk Organizers', 'sku' => 'ORG-001', 'quantity' => 20, 'received' => 20],
                        ],
                        'totalItems' => 300,
                    ],
                ],
                'totalItems' => 300,
                'status' => 'Delivered',
                'delivery_date' => '2024-11-08',
                'actual_delivery_date' => '2024-11-08',
                'driver_name' => 'Supplier Delivery',
                'vehicle_number' => 'DEF-9876',
                'notes' => 'Complete delivery received. All items inspected and stocked. Quality verification passed. Invoice processed.',
                'created_at' => '2024-11-05',
            ],
        ];
    }

    /**
     * Get ODOO RR deliveries (Main sheet)
     */
    private function getOdooRrDeliveries($status, $search)
    {
        $query = Delivery::with(['clientPurchaseOrder', 'supplierPurchaseOrder'])
            ->orderBy('created_at', 'desc');

        if ($status) {
            $query->where('status', $status);
        }

        if ($search) {
            $query->where(function($q) use ($search) {
                $q->where('odoo_rr_number', 'like', "%{$search}%")
                  ->orWhere('so_number', 'like', "%{$search}%")
                  ->orWhere('dr_number', 'like', "%{$search}%")
                  ->orWhere('customer_name', 'like', "%{$search}%");
            });
        }

        return $query->get()->map(function ($delivery) {
            return [
                'id' => $delivery->id,
                'no' => $delivery->id,
                'odoo_rr_number' => $delivery->odoo_rr_number,
                'so_number' => $delivery->so_number,
                'rr_date' => $delivery->rr_date?->format('Y-m-d'),
                'aim_po' => $delivery->aim_po,
                'principal_supplier' => $delivery->principal_supplier,
                'supplier_invoice' => $delivery->supplier_invoice,
                'customer_name' => $delivery->customer_name,
                'customer_po_number' => $delivery->customer_po_number,
                'customer_po_date' => $delivery->customer_po_date?->format('Y-m-d'),
                'dr_number' => $delivery->dr_number,
                'si_number' => $delivery->si_number,
                'dr_date' => $delivery->dr_date?->format('Y-m-d'),
                'delivery_date_to_customer' => $delivery->delivery_date_to_customer?->format('Y-m-d'),
                'vat_amount' => $delivery->calculated_vat,
                'vat_ex' => $delivery->calculated_vat_ex,
                'amount_with_vat' => $delivery->amount_with_vat,
                'sales_categorization' => $delivery->sales_categorization,
                'part_number' => $delivery->part_number,
                'items_description' => $delivery->items_description,
                'driver' => $delivery->driver ?? $delivery->driver_name,
                'no_of_days' => $delivery->calculated_days,
                'status' => $delivery->status,
            ];
        });
    }

    /**
     * Get Pullout deliveries
     */
    private function getPulloutDeliveries($status, $search)
    {
        $query = DeliveryPullout::orderBy('created_at', 'desc');

        if ($status) {
            $query->where('status', $status);
        }

        if ($search) {
            $query->where(function($q) use ($search) {
                $q->where('odoo_reference', 'like', "%{$search}%")
                  ->orWhere('so_number', 'like', "%{$search}%")
                  ->orWhere('requested_by', 'like', "%{$search}%");
            });
        }

        return $query->get();
    }

    /**
     * Get Service deliveries
     */
    private function getServiceDeliveries($status, $search)
    {
        $query = DeliveryService::orderBy('created_at', 'desc');

        if ($status) {
            $query->where('status', $status);
        }

        if ($search) {
            $query->where(function($q) use ($search) {
                $q->where('customer_name', 'like', "%{$search}%")
                  ->orWhere('dr_number', 'like', "%{$search}%")
                  ->orWhere('si_number', 'like', "%{$search}%");
            });
        }

        return $query->get()->map(function($service) {
            return [
                'id' => $service->id,
                'no' => $service->no,
                'service_description' => $service->service_description,
                'customer_name' => $service->customer_name,
                'customer_po_number' => $service->customer_po_number,
                'customer_po_date' => $service->customer_po_date?->format('Y-m-d'),
                'dr_number' => $service->dr_number,
                'si_number' => $service->si_number,
                'invoice_date' => $service->invoice_date?->format('Y-m-d'),
                'vat_amount' => $service->vat_amount,
                'vat_ex' => $service->vat_ex,
                'amount_with_vat' => $service->amount_with_vat,
                'delivery_date' => $service->delivery_date?->format('Y-m-d'),
                'driver' => $service->driver,
                'status' => $service->status,
            ];
        });
    }

    /**
     * Get Rehab deliveries
     */
    private function getRehabDeliveries($status, $search)
    {
        $query = DeliveryRehab::orderBy('created_at', 'desc');

        if ($status) {
            $query->where('status', $status);
        }

        if ($search) {
            $query->where(function($q) use ($search) {
                $q->where('rehab_pullout', 'like', "%{$search}%")
                  ->orWhere('requested_by', 'like', "%{$search}%");
            });
        }

        return $query->get();
    }

    /**
     * Get Open DR deliveries
     */
    private function getOpenDrDeliveries($status, $search)
    {
        $query = DeliveryOpenDr::orderBy('created_at', 'desc');

        if ($status) {
            $query->where('status', $status);
        }

        if ($search) {
            $query->where(function($q) use ($search) {
                $q->where('customer', 'like', "%{$search}%")
                  ->orWhere('dr_number', 'like', "%{$search}%")
                  ->orWhere('requested_by', 'like', "%{$search}%");
            });
        }

        return $query->get();
    }

    /**
     * Display the Excel-style delivery monitoring page
     */
    public function monitoring(Request $request)
    {
        $sheet = $request->input('sheet', 'odoo_rr');
        $search = $request->input('search');
        $status = $request->input('status');

        // Get deliveries based on active sheet
        switch ($sheet) {
            case 'pullout':
                $deliveries = $this->getPulloutDeliveries($status, $search);
                break;
            case 'services':
                $deliveries = $this->getServiceDeliveries($status, $search);
                break;
            case 'rehab':
                $deliveries = $this->getRehabDeliveries($status, $search);
                break;
            case 'open_dr':
                $deliveries = $this->getOpenDrDeliveries($status, $search);
                break;
            default:
                $deliveries = $this->getOdooRrDeliveries($status, $search);
        }

        // Calculate stats for each sheet
        $stats = [
            'odoo_rr' => Delivery::whereNotNull('odoo_rr_number')->count(),
            'pullout' => DeliveryPullout::count(),
            'services' => DeliveryService::count(),
            'rehab' => DeliveryRehab::count(),
            'open_dr' => DeliveryOpenDr::count(),
            'total' => Delivery::whereNotNull('odoo_rr_number')->count() + 
                      DeliveryPullout::count() + 
                      DeliveryService::count() + 
                      DeliveryRehab::count() + 
                      DeliveryOpenDr::count(),
        ];

        return Inertia::render('DeliveryMonitoring', [
            'deliveries' => $deliveries,
            'stats' => $stats,
            'filters' => [
                'sheet' => $sheet,
                'search' => $search,
                'status' => $status,
            ],
        ]);
    }
}

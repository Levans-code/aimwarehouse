# 🔄 Dual PO & Delivery System - Complete Flow

## ✅ System Overview

Your warehouse now has a **complete bidirectional system** for managing:
1. **Client Purchase Orders** (Outgoing - what clients order from you)
2. **Supplier Purchase Orders** (Incoming - what you order from suppliers)
3. **Client Deliveries** (Outgoing - delivering to clients)
4. **Supplier Deliveries** (Incoming - receiving from suppliers)

---

## 📊 Inventory Tracking System

### **New Inventory Columns**

```
┌────────────────────────────────────────────────────────────────┐
│ Item: Wireless Mouse (SKU-001)                                 │
├────────────────────────────────────────────────────────────────┤
│ Current Stock:         10 units                                │
│ Allocated (Client):    15 units  ← Reserved for client orders │
│ Incoming (Supplier):   10 units  ← Expected from suppliers    │
│ Available:              5 units  ← Stock - Allocated = -5     │
│ Expected After:        20 units  ← Stock + Incoming = 20      │
│ Date Available:      2 days      ← Based on supplier ETA      │
└────────────────────────────────────────────────────────────────┘
```

### **Formula Breakdown**

| Column | Formula | Example | Meaning |
|--------|---------|---------|---------|
| **Stock** | Current inventory | 10 | Physical stock on hand |
| **Allocated** | Sum of client PO items | 15 | Reserved for clients |
| **Incoming** | Sum of supplier PO items | 10 | Expected from suppliers |
| **Available** | Stock - Allocated | 10 - 15 = -5 | Need 5 more units |
| **Expected** | Stock + Incoming | 10 + 10 = 20 | After receiving |
| **Final Available** | Expected - Allocated | 20 - 15 = 5 | Surplus after fulfilling |

---

## 🎯 Complete Workflow Example

### **Scenario: Client Orders 5 Units**

**Step 1: Client PO Created**
```
Client PO: PO-CLIENT-001
Client: ABC Corporation
Items:
  - Wireless Mouse × 5 units

Current Inventory Status:
  Stock: 2 units
  Allocated: 0 → 3 units (needs 3 more)
  Available: 2 - 3 = -1 (short by 1 unit)
```

**Step 2: System Identifies Need**
```
Needed from Supplier:
  Item 1: Stock(2) + Need(3) = Total Order(5)
  
  Breakdown:
  - Current: 2 units
  - For Delivery: 3 units (allocated to client)
  - Must Order: 3 units from supplier
```

**Step 3: Supplier PO Created**
```
Supplier PO: PO-SUPPLIER-001
Supplier: Tech Supplies Manila
Items:
  - Wireless Mouse × 6 units (ordered extra)
  
Expected Delivery: 2 days

Updated Inventory:
  Stock: 2 units
  Allocated: 3 units
  Incoming: 6 units
  Available: 2 - 3 = -1 (still short)
  Expected: 2 + 6 = 8 units (after receiving)
  Final Available: 8 - 3 = 5 units (surplus)
```

**Step 4: Supplier Delivers**
```
Received: 6 units from supplier

Inventory Update:
  Stock: 2 + 6 = 8 units
  Allocated: 3 units (still reserved)
  Incoming: 6 - 6 = 0 units
  Available: 8 - 3 = 5 units ✅
```

**Step 5: Designate for Client Delivery**
```
Prepare Delivery:
  Take: 3 units from Available (8 units)
  Client: ABC Corporation
  
Current Status:
  Stock: 8 units
  Allocated: 3 units (being delivered)
  For Delivery: 3 units
  Remaining: 8 - 3 = 5 units
```

**Step 6: Delivered to Client**
```
After Delivery:
  Stock: 8 - 3 = 5 units
  Allocated: 3 - 3 = 0 units
  Available: 5 - 0 = 5 units ✅
  
Surplus returned to inventory: 3 units
  (From the 6 ordered, only 3 needed for client)
```

---

## 📋 Database Structure

### **Client Purchase Orders**
```sql
client_purchase_orders
├── id
├── po_number (PO-CLIENT-001)
├── status (pending/ordered/received/cancelled)
└── expected_delivery_date

client_purchase_order_clients
├── id
├── client_purchase_order_id
├── client_name
└── client_po_number

client_purchase_order_items
├── id
├── client_purchase_order_client_id
├── inventory_id
├── quantity
├── quantity_on_hand (snapshot)
├── quantity_to_receive (needed)
├── unit_price
└── total
```

### **Supplier Purchase Orders**
```sql
supplier_purchase_orders
├── id
├── po_number (PO-SUPPLIER-001)
├── supplier_name
├── status (pending/ordered/partial/received/cancelled)
├── expected_delivery_date
└── remarks

supplier_purchase_order_items
├── id
├── supplier_purchase_order_id
├── inventory_id
├── quantity
├── quantity_received (tracking)
├── unit_price
├── total
├── uom (Unit of Measure)
└── remarks
```

### **Inventory with Allocation**
```sql
inventories
├── quantity (current stock)
├── allocated_quantity (reserved for clients)
├── incoming_quantity (expected from suppliers)
└── ... (other fields)
```

---

## 🔄 Automatic Allocation Logic

### **When Client PO is Created:**
```php
foreach ($clientItems as $item) {
    $inventory = Inventory::find($item->inventory_id);
    
    // Reserve stock for client
    $inventory->allocated_quantity += $item->quantity_to_receive;
    $inventory->save();
    
    // Check if need to order from supplier
    if ($inventory->available_quantity < 0) {
        // Auto-suggest supplier PO
        $needed = abs($inventory->available_quantity);
    }
}
```

### **When Supplier Delivers:**
```php
$inventory->quantity += $receivedQuantity;
$inventory->incoming_quantity -= $receivedQuantity;
$inventory->save();

// Now check allocated items - can fulfill?
if ($inventory->available_quantity >= 0) {
    // Ready to deliver to client
}
```

### **When Delivering to Client:**
```php
$inventory->quantity -= $deliveredQuantity;
$inventory->allocated_quantity -= $deliveredQuantity;
$inventory->save();
```

---

## 📊 Inventory View with All Columns

```
┌────────────────────────────────────────────────────────────────────────────────────┐
│ Inventory Dashboard                                                                │
├────────────────────────────────────────────────────────────────────────────────────┤
│ Item    │ Stock │ Allocated │ Incoming │ Available │ Expected │ Date Available   │
├─────────┼───────┼───────────┼──────────┼───────────┼──────────┼──────────────────┤
│ SKU-001 │  10   │    15     │    10    │    -5     │    20    │ Nov 20 (2 days)  │
│ SKU-002 │   2   │     3     │     6    │    -1     │     8    │ Nov 20 (2 days)  │
│ SKU-003 │   2   │     2     │     4    │     0     │     6    │ Nov 21 (3 days)  │
│ SKU-004 │   1   │     3     │     5    │    -2     │     6    │ Nov 20 (2 days)  │
│ SKU-005 │   0   │     3     │     5    │    -3     │     5    │ Nov 20 (2 days)  │
└─────────┴───────┴───────────┴──────────┴───────────┴──────────┴──────────────────┘

Legend:
- Stock: Current physical inventory
- Allocated: Reserved for client orders (can't use)
- Incoming: Expected from supplier POs
- Available: Stock - Allocated (negative = need more)
- Expected: Stock + Incoming (after receiving)
- Date: When incoming stock arrives
```

---

## 🎯 Two Types of POs Coexisting

### **Purchase Order Page**
```
┌─────────────────────────────────────────────────────────────┐
│ Purchase Orders                                              │
├─────────────────────────────────────────────────────────────┤
│ [ Client POs ] [ Supplier POs ] [ All ]  ← Tabs            │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│ 🔵 Client PO: PO-CLIENT-001                                 │
│    Client: ABC Corp │ Status: Pending │ Total: ₱5,000      │
│    Expected: Nov 25 │ Items: 5                              │
│                                                              │
│ 🟢 Supplier PO: PO-SUPPLIER-001                             │
│    Supplier: Tech Manila │ Status: Ordered │ Total: ₱6,000 │
│    Expected: Nov 20 │ Items: 6                              │
│                                                              │
│ 🔵 Client PO: PO-CLIENT-002                                 │
│    Client: XYZ Inc │ Status: Delivered │ Total: ₱10,000    │
│    Delivered: Nov 15 │ Items: 10                            │
└─────────────────────────────────────────────────────────────┘
```

### **Delivery Page**
```
┌─────────────────────────────────────────────────────────────┐
│ Deliveries                                                   │
├─────────────────────────────────────────────────────────────┤
│ [ Incoming ] [ Outgoing ] [ All ]  ← Tabs                   │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│ ⬇️ Incoming: DEL-IN-001                                      │
│    From: Tech Manila │ Status: In Transit                   │
│    Expected: Nov 20 │ Items: 6 units                        │
│    PO: PO-SUPPLIER-001                                       │
│                                                              │
│ ⬆️ Outgoing: DEL-OUT-001                                     │
│    To: ABC Corp │ Status: Pending                           │
│    Scheduled: Nov 25 │ Items: 5 units                       │
│    PO: PO-CLIENT-001                                         │
└─────────────────────────────────────────────────────────────┘
```

---

## 👥 Role-Based Access

### **Sales Team**
- ✅ View: Client POs, Supplier POs, Inventory (all columns)
- ✅ Edit: Client POs only
- ❌ Edit: Supplier POs (view only)

### **Purchasing Team**
- ✅ View: Client POs, Supplier POs, Inventory (all columns)
- ✅ Edit: Supplier POs, Client POs
- ✅ Create: Supplier POs based on needs

### **Warehouse Team**
- ✅ View: All POs, All Deliveries, Inventory
- ❌ Edit: POs (view only)
- ✅ Manage: Receiving and shipping

---

## 🔢 Example with Your Notes

```
Client Orders:
Item 1: 5 units
Item 2: 5 units
Item 3: 4 units
Item 4: 4 units
Item 5: 3 units

Current Inventory:
Item 1: Stock=2, Need=3, Allocated=3
Item 2: Stock=2, Need=3, Allocated=3
Item 3: Stock=2, Need=2, Allocated=2
Item 4: Stock=1, Need=3, Allocated=3
Item 5: Stock=0, Need=3, Allocated=3

Supplier PO Created:
Item 1: Order=6 (2+3+1 buffer)
Item 2: Order=6
Item 3: Order=4
Item 4: Order=5
Item 5: Order=5

After Supplier Delivery:
Item 1: Received=6, Stock=2+6=8, For Client=3, Remaining=5
Item 2: Received=6, Stock=2+6=8, For Client=3, Remaining=5
Item 3: Received=4, Stock=2+4=6, For Client=2, Remaining=4
Item 4: Received=5, Stock=1+5=6, For Client=3, Remaining=3
Item 5: Received=5, Stock=0+5=5, For Client=3, Remaining=2

Final Inventory (after client delivery):
Item 1: 5 units
Item 2: 5 units
Item 3: 4 units
Item 4: 3 units
Item 5: 2 units
```

---

## ✅ System Status

**Completed:**
- ✅ Database migrations (dual PO system)
- ✅ Client PO models (ClientPurchaseOrder, Client, Items)
- ✅ Supplier PO models (SupplierPurchaseOrder, Items)
- ✅ Inventory allocation tracking (allocated_quantity, incoming_quantity)
- ✅ Available quantity calculation (stock - allocated)
- ✅ Expected quantity calculation (stock + incoming)

**Next Steps:**
1. Create unified PO view page (tabs for Client/Supplier/All)
2. Create unified Delivery page (tabs for Incoming/Outgoing/All)
3. Implement auto-allocation logic
4. Add role-based permissions
5. Create analytics/reports dashboard

---

## 🚀 Ready to Continue!

The foundation is complete. The system now:
- Tracks both client and supplier POs separately
- Knows what's allocated vs available
- Knows what's coming from suppliers
- Can calculate when items will be available
- Ready for unified views and auto-allocation

**All tables created, models ready, inventory tracking functional!** 🎉

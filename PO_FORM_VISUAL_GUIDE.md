# 📸 Purchase Order Form - Visual Guide

## Create PO Form Layout

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  Create Purchase Order                                                       │
│  Create a PO for multiple clients with their respective items               │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │ Purchase Order Details                                              │   │
│  ├─────────────────────────────────────────────────────────────────────┤   │
│  │ PO Number *      │ Status          │ Expected Delivery Date *      │   │
│  │ [PO-2025-001]    │ [Pending    ▼]  │ [2025-11-30]                 │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                              │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │ Client 1                                              [🗑️ Remove]    │   │
│  ├─────────────────────────────────────────────────────────────────────┤   │
│  │ Client Name *            │ Client PO Number                         │   │
│  │ [ABC Corporation      ]  │ [CLIENT-PO-001    ]                     │   │
│  │                                                                      │   │
│  │ Items                                          [+ Add Item]         │   │
│  │ ┌──────────────────────────────────────────────────────────────┐  │   │
│  │ │ Item         │ Qty │ On Hand │ To Recv │ Price  │ Total    │🗑│  │   │
│  │ ├──────────────────────────────────────────────────────────────┤  │   │
│  │ │ [Wireless Mouse▼]│[50]│   150   │  [50]   │[100.00]│₱5,000│🗑│  │   │
│  │ │ [Keyboard     ▼]│[30]│    75   │  [30]   │[150.00]│₱4,500│🗑│  │   │
│  │ └──────────────────────────────────────────────────────────────┘  │   │
│  │                                                                      │   │
│  │                              Client Total: ₱9,500.00                │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                              │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │ Client 2                                              [🗑️ Remove]    │   │
│  ├─────────────────────────────────────────────────────────────────────┤   │
│  │ Client Name *            │ Client PO Number                         │   │
│  │ [XYZ Inc              ]  │ [XYZ-123          ]                     │   │
│  │                                                                      │   │
│  │ Items                                          [+ Add Item]         │   │
│  │ ┌──────────────────────────────────────────────────────────────┐  │   │
│  │ │ Item         │ Qty │ On Hand │ To Recv │ Price  │ Total    │🗑│  │   │
│  │ ├──────────────────────────────────────────────────────────────┤  │   │
│  │ │ [Monitor 24" ▼] │[20]│    45   │  [20]   │[5000  ]│₱100K │🗑│  │   │
│  │ └──────────────────────────────────────────────────────────────┘  │   │
│  │                                                                      │   │
│  │                              Client Total: ₱100,000.00              │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                              │
│  ┌═══════════════════════════════════════════════════════════════════┐    │
│  ║              [+ Add Another Client]                                ║    │
│  ║           (Dashed blue border button)                              ║    │
│  └═══════════════════════════════════════════════════════════════════┘    │
│                                                                              │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │ 💰 Purchase Order Total                   Total Clients              │   │
│  │    ₱109,500.00                                  2                    │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                              │
│                                [ Cancel ]  [💾 Create Purchase Order ]      │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Field Breakdown

### **PO Header (Top Section - White Box)**
```
┌─────────────────────────────────────────────┐
│ PO Number *: [PO-2025-001    ]             │
│ Status:      [Pending        ▼]            │
│ Expected:    [2025-11-30     📅]           │
└─────────────────────────────────────────────┘
```
- **PO Number**: Must be unique (validated)
- **Status**: Dropdown (pending/ordered/received/cancelled)
- **Date**: Date picker, required

---

### **Client Section (Blue Border Box, Repeatable)**
```
┌───────────────────────────────────────────────────────────┐
│ Client 1                               [🗑️ Remove]         │
├───────────────────────────────────────────────────────────┤
│ Client Name *:        [ABC Corporation          ]         │
│ Client PO Number:     [CLIENT-PO-001            ]         │
│                                                            │
│ Items Table:                         [+ Add Item]         │
│ ┌────────────────────────────────────────────────────┐   │
│ │ Item      │ Qty │ Hand │ Recv │ Price │ Total  │  │   │
│ ├────────────────────────────────────────────────────┤   │
│ │ [Item▼]   │[10] │ 150  │ [10] │[100]  │₱1,000 │🗑│   │
│ └────────────────────────────────────────────────────┘   │
│                                                            │
│                        Client Total: ₱1,000.00            │
└───────────────────────────────────────────────────────────┘
```

#### **Client Details**
- **Client Name**: Text input, required (*)
- **Client PO**: Their PO reference number (optional)

#### **Items Table Columns**
1. **Item**: Dropdown of all inventory items (SKU - Name)
2. **Quantity**: Number input, required, min=1
3. **On Hand**: Read-only, shows current inventory stock
4. **To Receive**: Number input, expected quantity
5. **Unit Price**: Auto-filled when item selected, editable
6. **Total**: Auto-calculated (Qty × Price), read-only
7. **🗑️**: Remove item button

---

## User Flow Example

### **Step 1: Open Create PO**
```
Purchase Orders Page → Click "Create PO" Button
                      ↓
        Create Purchase Order Form
```

### **Step 2: Fill PO Header**
```
PO Number:       PO-2025-100
Status:          Pending
Expected Date:   2025-11-30
```

### **Step 3: Add First Client**
```
Client Name:     ABC Corporation
Client PO:       ABC-PO-001

Click [+ Add Item]:
  Item: Wireless Mouse (SKU-001)
  Quantity: 50
  On Hand: 150 (auto-shown)
  To Receive: 50
  Unit Price: ₱100.00 (auto-filled)
  Total: ₱5,000.00 (auto-calculated)
```

### **Step 4: Add More Items to Same Client**
```
Click [+ Add Item] again:
  Item: Keyboard (SKU-002)
  Quantity: 30
  On Hand: 75
  To Receive: 30
  Unit Price: ₱150.00
  Total: ₱4,500.00

Client Total updates: ₱9,500.00
```

### **Step 5: Add Another Client**
```
Click [+ Add Another Client]:
  New client section appears

Client Name:     XYZ Inc
Client PO:       XYZ-123

Add Items:
  - Monitor × 20 @ ₱5,000 = ₱100,000

Client Total: ₱100,000.00
```

### **Step 6: Review Totals**
```
Grand Total Box (Blue):
  Total Amount: ₱109,500.00
  Total Clients: 2
```

### **Step 7: Submit**
```
Click [Create Purchase Order]
  ↓
Validation passes
  ↓
Saved to database
  ↓
Redirected to PO list
  ↓
Success message shown
```

---

## Auto-Calculations

### **Item Total**
```
Total = Quantity × Unit Price

Example:
  Quantity: 50
  Unit Price: ₱100.00
  ────────────────────
  Total: ₱5,000.00 ✅
```

### **Client Total**
```
Client Total = Sum of all item totals for that client

Example Client 1:
  Item 1: ₱5,000.00
  Item 2: ₱4,500.00
  ─────────────────
  Total:  ₱9,500.00 ✅
```

### **Grand Total**
```
Grand Total = Sum of all client totals

Example:
  Client 1: ₱9,500.00
  Client 2: ₱100,000.00
  ──────────────────────
  Total:    ₱109,500.00 ✅
```

---

## Button Actions

### **Main Actions**
- **Cancel**: Discards form, returns to PO list
- **Create Purchase Order**: Validates and saves everything

### **Dynamic Actions**
- **+ Add Item**: Adds new row to client's items table
- **+ Add Another Client**: Adds new client section
- **🗑️ Remove** (Client): Removes entire client section
- **🗑️ Remove** (Item): Removes single item row

---

## Smart Behaviors

### **When Item Selected**
```
User selects "Wireless Mouse" from dropdown
  ↓
System automatically:
  - Fills Unit Price: ₱100.00
  - Shows On Hand: 150 units
  - User enters Quantity: 50
  - System calculates Total: ₱5,000.00
```

### **When Quantity/Price Changes**
```
User changes Quantity from 50 to 100
  ↓
System recalculates:
  - Item Total: ₱10,000.00
  - Client Total: ₱14,500.00
  - Grand Total: ₱114,500.00
```

### **On Submit**
```
Click Create Purchase Order
  ↓
Frontend Validation:
  ✓ PO Number filled
  ✓ At least 1 client
  ✓ Each client has name
  ✓ Each client has ≥1 item
  ↓
Backend Validation:
  ✓ PO Number unique
  ✓ All fields valid
  ✓ Inventory IDs exist
  ↓
Database Transaction:
  1. Create PO record
  2. Create client records
  3. Create item records
  4. Calculate all totals
  ↓
Success! Redirect to list
```

---

## Color Scheme

- **PO Header**: White box with subtle shadow
- **Client Sections**: White box with **blue border**
- **Add Client Button**: Dashed blue border, blue bg on hover
- **Add Item Button**: Solid blue, white text
- **Client Total**: Light blue background
- **Grand Total**: **Blue gradient**, white text, large font
- **Remove Buttons**: Red icon, hover darker red
- **Create Button**: Blue, white text

---

## Responsive Design

### **Desktop** (>768px)
- 3-column grid for PO header
- Full table with all columns visible
- Side-by-side buttons

### **Tablet** (768px)
- 2-column grid for inputs
- Table scrolls horizontally if needed

### **Mobile** (<640px)
- Single column layout
- Stacked inputs
- Compact table with essential columns
- Full-width buttons

---

## Access URLs

- **List**: `http://aimwarehouse.test/purchase-orders`
- **Create**: `http://aimwarehouse.test/purchase-orders/create`
- **Show** (future): `http://aimwarehouse.test/purchase-orders/{id}`

---

## ✅ Ready to Use!

All components are built and working:
- ✅ Form renders correctly
- ✅ Add/remove clients works
- ✅ Add/remove items works
- ✅ Auto-calculations work
- ✅ Validation works
- ✅ Submission works
- ✅ Database saves correctly

**Start creating purchase orders now!** 🚀

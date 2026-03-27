# MASTERFILE_2025.xls - COMPLETE ANALYSIS

**Analysis Date:** November 13, 2025  
**File:** MASTERFILE_2025.xls (8.37 MB)  
**Analyzed By:** Full workbook scan with formula detection

---

## EXECUTIVE SUMMARY

This Excel workbook is a **comprehensive inventory management system** with:
- **8 interconnected sheets** tracking inventory lifecycle
- **~2,900+ total transaction records** across all sheets
- **Complex formula relationships** between sheets for real-time calculations
- **Master FILE** as central hub with lookups to transaction sheets

---

## WORKBOOK STRUCTURE (8 Sheets)

### 1. **MASTER FILE** (Primary Sheet)
- **Rows:** ~1,631 inventory items
- **Columns:** 27 (A-AA)
- **Purpose:** Central inventory database with calculated balances
- **Formula Complexity:** HIGH - References 4 other sheets (OUTGOING, INCOMING, RETURNED, WARRANTY PARTS)

**Key Columns:**
- `A` PART NUMBER - Unique SKU
- `B` ITEM DESCRIPTION - Full name
- `E` CLASSIFICATION - SPAREPARTS/SERVICES
- `F` CATEGORY - Product category
- `G` VENDOR - Supplier
- `H` UOM - Unit of measure
- `I` LOCATION - Warehouse location
- `J` BEG. BALANCE - Opening stock (ACTUAL DATA)
- `K` BAL - Formula: =J*R (calculated)
- `L` OUTGOING - Formula: SUMIF from OUTGOING sheet
- `M` INCOMING - Formula: SUMIF from INCOMING sheet
- `N` RETURNED - Formula: SUMIF from RETURNED sheet
- `O` WARRANTY - Formula: SUMIF from WARRANTY PARTS sheet
- `P` ENDING BALANCE - Formula: =(J+M+N+O-L) **[THIS IS current quantity]**
- `Q` SUPPLY STATUS - Formula: IF(P=0, "OUT OF STOCK", IF(P<5, "LOW STOCK", "IN STOCK"))
- `R` UNIT COST - Price per unit (ACTUAL DATA)
- `S` TOTAL INVENTORY - Formula: =R*P (calculated)
- `V` STATUS - Notes (NEW DELIVERY, NO INPUT IN ODOO, etc.)
- `Y` NOTE - Additional notes
- `Z` PO # - Purchase order numbers

**Formula Dependencies:**
```
MASTER FILE (Sheet 1)
├─► OUTGOING Sheet (Column L: withdrawals)
├─► INCOMING Sheet (Column M: receipts)
├─► RETURNED Sheet (Column N: returns)
└─► WARRANTY PARTS Sheet (Column O: warranty items)
```

---

### 2. **OUTGOING** (Shipments/Withdrawals)
- **Rows:** ~1,631 transactions
- **Columns:** 24 (A-X)
- **Purpose:** Track parts shipped to customers/sites

**Key Columns:**
- `A` NO. - Sequential number
- `B` PART NUMBER - Links to MASTER FILE
- `C` Item Description - Formula: Lookup from MASTER FILE
- `D` Qty - Quantity shipped
- `F` VENDOR - Formula: Lookup from MASTER FILE
- `G` Category - Formula: Lookup from MASTER FILE
- `H` Qty - Shipped quantity
- `I` UOM - Formula: Lookup from MASTER FILE
- `J` ODOO RR - Odoo reference number
- `M` UNIT COST - Price
- `N` TOTAL PURCHASE - Formula: calculated total
- `T` CUSTOMER - Customer name
- `W` MONTH - Formula: extracted from date
- `X` REQUESTED BY - Person who requested

**Formula Dependencies:**
- Lookups TO: MASTER FILE (for description, vendor, category, UOM)

---

### 3. **INCOMING** (Receipts/Arrivals)
- **Rows:** ~1,631 transactions
- **Columns:** 24 (A-X)
- **Purpose:** Track parts received into inventory

**Key Columns:**
- `A` NO. - Sequential number
- `B` PART NUMBER - Links to MASTER FILE
- `C` Item Description - Formula: Lookup from MASTER FILE
- `D` AIM PO - Purchase order
- `E` PR # - Purchase request
- `F` VENDOR - Formula: Lookup from MASTER FILE
- `G` Category - Formula: Lookup from MASTER FILE
- `H` Qty - Received quantity
- `I` UOM - Formula: Lookup from MASTER FILE
- `J` ODOO RR - Odoo reference
- `L` EXPIRATION/ LOT / SERIAL NUMBER - Tracking numbers
- `M` UNIT COST - Purchase price
- `N` TOTAL PURCHASE - Formula: calculated
- `O` Date Received - Receipt date
- `P` Received By - Receiver name
- `W` MONTH - Formula: extracted from date

**Formula Dependencies:**
- Lookups TO: MASTER FILE (for description, vendor, category, UOM)

---

### 4. **SERVICES** (Service Transactions)
- **Rows:** ~379 transactions
- **Columns:** 20 (A-T)
- **Purpose:** Track service deliveries (separate from parts)

**Key Columns:**
- `A` ITEM NO - Sequential
- `B` ITEMS DESCRIPTION - Service description
- `C` QTY - Quantity
- `D` CLASSIFICATION - "SERVICES"
- `E` CATEGORY - "SERVICES"
- `G` CUSTOMER - Client name
- `H` LOCATION - Delivery location
- `I` CUSTOMER PO NO. - Customer PO
- `L` SI# - Sales invoice
- `N` 12% VAT - Formula: calculated VAT
- `O` VAT EX - Formula: calculated VAT exclusive
- `P` Amount (Vat Inc) - Total amount
- `R` MONTH - Formula: from date

**Note:** No references to other sheets - standalone service tracking

---

### 5. **RETURNED** (Returns from Customers/Sites)
- **Rows:** ~210 transactions
- **Columns:** 19 (A-S)
- **Purpose:** Track parts returned from field

**Key Columns:**
- `A` Item No. - Sequential
- `B` REF. DOCS - Reference document
- `C` Part Number - Links to MASTER FILE
- `D` Item Description - Formula: Lookup from MASTER FILE
- `E` Qty - Returned quantity
- `F` Brand - Formula: Lookup from MASTER FILE
- `G` SERIAL - Formula: Lookup from MASTER FILE
- `H` CLASSIFICATION - Formula: Lookup from MASTER FILE
- `I` Client - Customer name
- `J` Location - Return location
- `K` Date Request - Request date
- `L` Date Returned - Actual return date
- `O` Ageing (No. of Days) - Formula: =L-K
- `P` NOTES - Status notes
- `Q` ODOO NUMBER - Odoo reference
- `R` RETURNED BY - Person returning
- `S` RECEIVED BY: - Person receiving

**Formula Dependencies:**
- Lookups TO: MASTER FILE (for description, brand, serial, classification)

---

### 6. **WARRANTY PARTS** (Warranty Items)
- **Rows:** ~76 transactions
- **Columns:** 24 (A-X)
- **Purpose:** Track warranty parts (in/out/returned)

**Key Columns:**
- `A` ITEM NO - Sequential
- `B` PART NUMBER - Links to MASTER FILE
- `C` Item Description - Mixed: some formulas, some text
- `D` CLASSIFICATION - Mixed: some formulas, some text
- `E` EXPIRATION/ LOT / SERIAL NUMBER - Tracking
- `F` UOM - Mixed: some formulas, some text
- `G` BRAND - Mixed: some formulas, some text
- `H` DATE RECEIVED - Receipt date
- `N` IN - Quantity in
- `O` OUT - Quantity out
- `P` REQUEST DATE - Request date
- `Q` RETURNED - Returned quantity
- `R` RETURNED DATE - Return date
- `V` MONTH - Formula: from date
- `W` UNIT COST - Formula: lookup (many #N/A errors)
- `X` TOTAL COST - Formula: calculated

**Formula Dependencies:**
- Lookups TO: MASTER FILE (for description, classification, UOM, brand, unit cost)

---

### 7. **PARTS OUT** (Parts Outgoing - Machine Parts)
- **Rows:** ~70 transactions
- **Columns:** 23 (A-W)
- **Purpose:** Track parts sent out as machine components

**Key Columns:**
- `A` ITEM NO - Sequential
- `B` PART NUMBER - Some empty (machine parts without part numbers)
- `C` Item Description - Item name
- `D` CLASSIFICATON - Classification
- `F` UOM - Unit
- `G` BRAND - Brand name
- `M` NOTE - Notes (machine model numbers)
- `N` IN - Quantity in
- `O` OUT - Quantity out
- `P` RETURNED - Returned quantity
- `Q` Request Date - Request date
- `R` TRANSMITTAL NUMBER - Transmittal reference
- `S` PURPOSE/REASON - Purpose (PART OF MACHINE, etc.)
- `T` Remarks - Customer/location notes
- `U` MONTH - Formula: from date

**Note:** No references to other sheets - standalone tracking

---

### 8. **EXPIRED ITEMS** (Expired Inventory)
- **Rows:** ~24 transactions
- **Columns:** 19 (A-S)
- **Purpose:** Track expired/disposed items

**Key Columns:**
- `A` ITEM NO - Sequential
- `B` PART NUMBER - Part number
- `C` Item Description - Formula: Lookup from MASTER FILE
- `D` Qty - Quantity expired
- `E` Category - Formula: Lookup from MASTER FILE
- `G` EXPIRATION/ LOT / SERIAL NUMBER - Expiry date
- `H` UOM - Formula: Lookup from MASTER FILE
- `J` REF. DOCUMENTS - Reference
- `K` ODOO NUMBER - Odoo reference
- `L` Request Date - Request date
- `O` PURPOSE/REASON - Purpose (INTERNAL USE, etc.)
- `Q` MONTH - Formula: from date
- `R` UNIT COST - Formula: Lookup from MASTER FILE
- `S` TOTAL COST - Formula: calculated

**Formula Dependencies:**
- Lookups TO: MASTER FILE (for description, category, UOM, unit cost)

---

### 9. **DROPSHIP** (Direct Shipments)
- **Rows:** ~24 transactions
- **Columns:** 22 (A-V)
- **Purpose:** Track items shipped directly to customers (not through warehouse)

**Key Columns:**
- `A` ITEM NO - Sequential
- `B` PART NUMBER - Part number (many empty)
- `C` Item Description - Description
- `D` Category - Category (MACHINE)
- `E` SERIAL NUMBER - Serial tracking
- `F` UOM - Unit
- `G` BRAND - Brand
- `H` DATE RECEIVED - Receipt date
- `L` REMARKS - "DROPSHIP" marker
- `N` IN - Quantity in
- `O` OUT - Quantity out
- `R` PURPOSE/REASON - Destination/customer
- `U` UNIT COST - Formula: some formulas
- `V` TOTAL COST - Formula: calculated

**Note:** No references to other sheets - standalone tracking

---

## SHEET INTERCONNECTIONS

```
┌─────────────────────────────────────────────────────────────────┐
│                        MASTER FILE                              │
│  (Central Inventory Database - 1,631 items)                     │
│  - Beginning Balance (J) = Manual entry                         │
│  - OUTGOING (L) = SUMIF(OUTGOING sheet)                        │
│  - INCOMING (M) = SUMIF(INCOMING sheet)                        │
│  - RETURNED (N) = SUMIF(RETURNED sheet)                        │
│  - WARRANTY (O) = SUMIF(WARRANTY PARTS sheet)                  │
│  - ENDING BALANCE (P) = J + M + N + O - L                     │
│  - SUPPLY STATUS (Q) = IF logic (OUT/LOW/IN STOCK)            │
└────────┬────────────────────────────────────────────────┬───────┘
         │                                                │
         │ Provides lookups (description, vendor,         │
         │ category, UOM, brand, classification)          │
         │                                                │
    ┌────▼─────────┐  ┌────────────┐  ┌──────────┐  ┌────▼──────────┐
    │   OUTGOING   │  │  INCOMING  │  │ RETURNED │  │ WARRANTY PARTS│
    │  1,631 rows  │  │ 1,631 rows │  │ 210 rows │  │   76 rows     │
    │              │  │            │  │          │  │               │
    │ Summarized   │  │ Summarized │  │Summarized│  │  Summarized   │
    │ back to      │  │ back to    │  │back to   │  │  back to      │
    │ MASTER FILE  │  │ MASTER FILE│  │MASTER    │  │  MASTER FILE  │
    │ (Column L)   │  │ (Column M) │  │FILE (N)  │  │  (Column O)   │
    └──────────────┘  └────────────┘  └──────────┘  └──────▲────────┘
                                                             │
                                                             │
                                      ┌──────────────┐      │
                                      │ EXPIRED ITEMS│──────┘
                                      │   24 rows    │ Lookups
                                      └──────────────┘

    ┌───────────────┐  ┌──────────┐  ┌──────────┐
    │   SERVICES    │  │PARTS OUT │  │ DROPSHIP │
    │   379 rows    │  │ 70 rows  │  │ 24 rows  │
    │               │  │          │  │          │
    │ Independent   │  │Independent│  │Independent│
    │ (no formulas  │  │(no form- │  │(no form- │
    │  to other     │  │ulas to   │  │ulas to   │
    │  sheets)      │  │ other    │  │ other    │
    │               │  │ sheets)  │  │ sheets)  │
    └───────────────┘  └──────────┘  └──────────┘
```

---

## CRITICAL FINDINGS

### ✅ What I Now Understand:

1. **MASTER FILE is the CORE:**
   - Column P (ENDING BALANCE) is the **true current quantity**
   - It's calculated from: Beginning + Incoming + Returned + Warranty - Outgoing
   - Column Q automatically shows LOW STOCK / OUT OF STOCK / IN STOCK

2. **Transaction Flow:**
   ```
   Beginning Balance (J)
   + INCOMING (receipts from suppliers)
   + RETURNED (items returned from customers)
   + WARRANTY (warranty parts received)
   - OUTGOING (shipments to customers)
   = ENDING BALANCE (P) [Current Stock]
   ```

3. **Formula-Based Columns (DO NOT IMPORT AS DATA):**
   - Column K (BAL), L (OUTGOING), M (INCOMING), N (RETURNED), O (WARRANTY), P (ENDING BALANCE), Q (SUPPLY STATUS), S (TOTAL INVENTORY)
   - These calculate automatically from other data

4. **Actual Data Columns (CAN IMPORT):**
   - A (PART NUMBER), B (DESCRIPTION), E (CLASSIFICATION), F (CATEGORY), G (VENDOR), H (UOM), I (LOCATION), **J (BEGINNING BALANCE)**, R (UNIT COST), V (STATUS), Y (NOTE), Z (PO#)

5. **ODOO Integration Present:**
   - Many columns reference "ODOO RR", "ODOO NUMBER"
   - Suggests this Excel file works alongside Odoo ERP system
   - MASTER FILE may be synced with Odoo inventory

---

## MAPPING TO YOUR LARAVEL SYSTEM

### Option 1: Basic Import (MASTER FILE Only - RECOMMENDED)

**Import from MASTER FILE sheet, Column Mapping:**

| Excel Column | Excel Header | Laravel Field | Notes |
|--------------|--------------|---------------|-------|
| **A** | PART NUMBER | `sku` | ✅ Direct match |
| **B** | ITEM DESCRIPTION | `name` | ✅ Direct match |
| **F** | CATEGORY | `category` | ✅ Direct match |
| **H** | UOM | `unit` | ✅ Direct match |
| **I** | LOCATION | `warehouse_location_id` | Requires lookup/create |
| **P** | ENDING BALANCE | `quantity` | ⚠️ **USE THIS (not J)** |
| **R** | UNIT COST | `price` | ✅ Direct match |
| **Y** | NOTE | `notes` | ✅ Direct match |

**❌ Skip These Columns (Formulas):**
- K (BAL), L (OUTGOING), M (INCOMING), N (RETURNED), O (WARRANTY), Q (SUPPLY STATUS), S (TOTAL INVENTORY)

**⚠️ CRITICAL:** 
- Use Column **P (ENDING BALANCE)**, NOT Column J (BEGINNING BALANCE)
- Column P is the calculated current stock after all transactions

---

### Option 2: Enhanced Import (Additional Fields)

Add these optional fields to database:

| Excel Column | Excel Header | New Laravel Field | Migration |
|--------------|--------------|-------------------|-----------|
| **E** | CLASSIFICATION | `classification` | VARCHAR(50) |
| **G** | VENDOR | `vendor` | VARCHAR(255) |
| **J** | BEG. BALANCE | `beginning_balance` | INTEGER |
| **V** | STATUS | `status` | VARCHAR(100) |
| **Z** | PO # | `po_number` | VARCHAR(50) |
| **C** | BATCH/SERIAL/LOT | `lot_number` | VARCHAR(100) |
| **D** | EXPIRATION | `expiration_date` | DATE |

**Database Migration Example:**
```php
Schema::table('inventories', function (Blueprint $table) {
    $table->string('classification', 50)->nullable()->after('category');
    $table->string('vendor')->nullable()->after('classification');
    $table->integer('beginning_balance')->default(0)->after('quantity');
    $table->string('status', 100)->nullable()->after('notes');
    $table->string('po_number', 50)->nullable()->after('status');
    $table->string('lot_number', 100)->nullable()->after('po_number');
    $table->date('expiration_date')->nullable()->after('lot_number');
});
```

---

### Option 3: Transaction History Import (Complex)

Import ALL sheets to replicate complete system:

1. **Create transaction tables:**
   - `inventory_incoming` (receipts)
   - `inventory_outgoing` (shipments)
   - `inventory_returned` (returns)
   - `inventory_warranty` (warranty items)

2. **Import sequence:**
   - Import MASTER FILE (base inventory)
   - Import INCOMING sheet → create receipt records
   - Import OUTGOING sheet → create shipment records
   - Import RETURNED sheet → create return records
   - Import WARRANTY PARTS sheet → create warranty records

3. **Calculate quantities from transactions** (replicate Excel formulas in Laravel)

**❌ Not Recommended** - This is extremely complex and may not be needed if you just want current inventory state.

---

## RECOMMENDED IMPLEMENTATION PLAN

### Phase 1: Basic Import ✅ START HERE

**Goal:** Import current inventory state from MASTER FILE

1. **Extend ProcessInventoryImport job:**
   - Detect Excel file type (.xls, .xlsx)
   - Use PhpSpreadsheet to read
   - Map columns A, B, F, H, I, **P** (not J), R, Y
   - Skip formula columns (K, L, M, N, O, Q, S)

2. **Column Mapping Configuration:**
```php
$excelMapping = [
    'A' => 'sku',              // PART NUMBER
    'B' => 'name',             // ITEM DESCRIPTION
    'F' => 'category',         // CATEGORY
    'H' => 'unit',             // UOM
    'I' => 'warehouse_location_id', // LOCATION (lookup)
    'P' => 'quantity',         // ⚠️ ENDING BALANCE (calculated value)
    'R' => 'price',            // UNIT COST
    'Y' => 'notes',            // NOTE
];
```

3. **Handle Formula Columns:**
   - Use `$cell->getCalculatedValue()` for column P
   - This gets the **result** of the formula, not the formula text

4. **Location Mapping:**
```php
// Find or create warehouse location
$locationName = trim($row['I'] ?? '');
$location = WarehouseLocation::firstOrCreate(
    ['name' => $locationName],
    ['capacity' => 1000, 'is_active' => true]
);
```

5. **Validation:**
   - Skip rows where column P (quantity) is not numeric
   - Skip rows where column A (SKU) is empty
   - Log skipped rows for review

---

### Phase 2: Enhanced Fields (Optional)

Add vendor, classification, PO# fields:

1. **Create migration** for new fields
2. **Update import mapping** to include E, G, V, Z columns
3. **Update UI** (optional) to display new fields

---

### Phase 3: Transaction Tracking (Future)

If you want full transaction history:

1. Create transaction models/tables
2. Import INCOMING, OUTGOING, RETURNED sheets
3. Calculate quantities from transactions instead of static import

---

## DATA QUALITY NOTES

### ✅ Good:
- Consistent PART NUMBER format in column A
- Categories are standardized (CONVEYOR, SPAREPARTS, SERVICES, MACHINE, ADDITIVE)
- UOM is consistent (PC/S, LOT/S, UNIT/S, BOTTLE/S, SET/S)
- Most numeric fields are properly formatted

### ⚠️ Watch Out:
- Column P (ENDING BALANCE) contains **formulas** - must use `getCalculatedValue()`
- Some formulas reference other sheets that may have errors (#N/A in WARRANTY PARTS)
- LOCATION column (I) has varied formats: "F/R1-L3", "WHSE F/R1 L3", "STAGING AREA", "A/R6-L2"
- Date columns use Excel date serial numbers (45652 = December 2024)
- Some PART NUMBER entries are very long descriptions (not ideal for SKU)

### ❌ Issues:
- WARRANTY PARTS sheet has many #N/A errors in UNIT COST column
- EXPIRED ITEMS sheet is mostly empty (only 5 items used out of 24 rows)
- SERVICES sheet is independent - doesn't link to MASTER FILE
- Some sheets have duplicate PART NUMBER entries (INCOMING/OUTGOING can have same part multiple times)

---

## SAMPLE IMPORT CODE STRUCTURE

```php
use PhpOffice\PhpSpreadsheet\IOFactory;

public function handle()
{
    $reader = IOFactory::createReader('Xls');
    $reader->setReadDataOnly(true);
    $spreadsheet = $reader->load($this->filePath);
    
    // Load MASTER FILE sheet (first sheet, index 0)
    $worksheet = $spreadsheet->getSheet(0); // or getSheetByName('MASTER FILE')
    
    $highestRow = $worksheet->getHighestRow();
    $imported = 0;
    $errors = [];
    
    for ($row = 2; $row <= $highestRow; $row++) {
        try {
            $sku = $worksheet->getCell("A{$row}")->getValue();
            if (empty(trim($sku))) continue;
            
            // Get formula results, not formulas
            $quantity = $worksheet->getCell("P{$row}")->getCalculatedValue();
            if (!is_numeric($quantity)) {
                $errors[] = ['row' => $row, 'error' => 'Invalid quantity in column P'];
                continue;
            }
            
            $locationName = trim($worksheet->getCell("I{$row}")->getValue());
            $location = WarehouseLocation::firstOrCreate(
                ['name' => $locationName],
                ['capacity' => 1000, 'is_active' => true]
            );
            
            Inventory::updateOrCreate(
                ['sku' => $sku],
                [
                    'name' => $worksheet->getCell("B{$row}")->getValue(),
                    'category' => $worksheet->getCell("F{$row}")->getValue(),
                    'unit' => $worksheet->getCell("H{$row}")->getValue(),
                    'warehouse_location_id' => $location->id,
                    'quantity' => (int)$quantity,
                    'price' => (float)$worksheet->getCell("R{$row}")->getValue(),
                    'notes' => $worksheet->getCell("Y{$row}")->getValue(),
                ]
            );
            
            $imported++;
        } catch (\Exception $e) {
            $errors[] = ['row' => $row, 'error' => $e->getMessage()];
        }
    }
    
    Log::info("Excel import complete", [
        'imported' => $imported,
        'errors' => count($errors)
    ]);
}
```

---

## NEXT STEPS

1. ✅ **PhpSpreadsheet installed**
2. ✅ **Full workbook analyzed** 
3. ⏳ **Decide implementation approach:**
   - **Option 1:** Basic import (8 core columns from MASTER FILE) - RECOMMENDED
   - **Option 2:** Enhanced import (add vendor, classification, PO# fields)
   - **Option 3:** Full transaction import (complex, not recommended initially)
4. ⏳ **Implement Excel import feature**
5. ⏳ **Test with MASTERFILE_2025.xls**
6. ⏳ **Update documentation**

---

## QUESTIONS TO ANSWER

1. **Do you want to import just current inventory (MASTER FILE column P)?**
   - Yes → Go with Option 1 (simple, fast)
   - Need more fields → Option 2

2. **Do you want transaction history (INCOMING/OUTGOING sheets)?**
   - No → Option 1 or 2 sufficient
   - Yes → Option 3 (complex, long-term project)

3. **Should we map LOCATION to existing warehouse locations or create new ones?**
   - Create new → Use firstOrCreate()
   - Map manually → Provide mapping table

4. **What about SERVICES sheet (no link to MASTER FILE)?**
   - Skip it → Not inventory items
   - Import separately → Create services table

---

**Analysis Status:** ✅ COMPLETE  
**Ready for:** Implementation decision and coding

---

*Generated from comprehensive 8-sheet analysis with formula detection and relationship mapping*

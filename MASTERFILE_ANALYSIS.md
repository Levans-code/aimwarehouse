# MASTERFILE_2025.xls Analysis Report

## File Overview
- **Filename**: MASTERFILE_2025.xls
- **Size**: 8.37 MB
- **Format**: Excel 97-2003 (.xls)
- **Sheet Name**: MASTER FILE
- **Total Rows**: More than 100 (exact count requires full file load)

## Column Structure (27 columns with headers, A-AA)

| Column | Header | Type | Description |
|--------|--------|------|-------------|
| **A** | PART NUMBER | Text | Unique identifier (SKU) |
| **B** | ITEM DESCRIPTION | Text | Full item description |
| **C** | BATCH/SERIAL/LOT NUMBER | Text | Tracking numbers |
| **D** | EXPIRATION | Date/Text | Expiry dates |
| **E** | CLASSIFICATION | Text | Item type (SPAREPARTS, SERVICES) |
| **F** | CATEGORY | Text | Category (CONVEYOR, etc.) |
| **G** | VENDOR | Text | Supplier/Vendor name |
| **H** | UOM | Text | Unit of measurement (PC/S, LOT/S) |
| **I** | LOCATION | Text | Warehouse location (F/R1-L3, etc.) |
| **J** | BEG. BALANCE | Number | Beginning balance/Opening stock |
| **K** | BAL | Formula | Calculated balance (=J*R) |
| **L** | OUTGOING | Formula | Sum from OUTGOING sheet |
| **M** | INCOMING | Formula | Sum from INCOMING sheet |
| **N** | RETURNED | Formula | Sum from RETURNED sheet |
| **O** | WARRANTY | Formula | Sum from WARRANTY PARTS sheet |
| **P** | ENDING BALANCE | Formula | Calculated: (J+M+N+O-L) |
| **Q** | SUPPLY STATUS | Formula | OUT OF STOCK / LOW STOCK / IN STOCK |
| **R** | UNIT COST | Number | Price per unit (17000, 25000, etc.) |
| **S** | TOTAL INVENTORY | Formula | Total value (=R*P) |
| **T** | NEW PRICE | Number | Updated pricing (mostly empty) |
| **U** | *(empty)* | - | Unused column |
| **V** | STATUS | Text | Status notes (NEW DELIVERY, NO INPUT, etc.) |
| **W** | CLIENT | Text | Client information |
| **X** | MACHINE | Text | Machine assignment |
| **Y** | NOTE | Text | Additional notes |
| **Z** | PO # | Text | Purchase order numbers (P03906, P03757, etc.) |
| **AA** | REMARKS | Text | Additional remarks |

## Sample Data (First Row)

```
PART NUMBER: Photo Electric Switch, E3S-GS3E4
ITEM DESCRIPTION: Photo Electric Switch, E3S-GS3E4
CLASSIFICATION: SPAREPARTS
CATEGORY: CONVEYOR
VENDOR: AIMFAB
UOM: PC/S
LOCATION: F/R1-L3
BEG. BALANCE: 2
UNIT COST: 17000
STATUS: NEW DELIVERY
PO #: P03906
```

## Key Observations

### 1. **Complex Excel Workbook**
- This is not a standalone inventory file
- Contains formulas referencing OTHER sheets: OUTGOING, INCOMING, RETURNED, WARRANTY PARTS
- Many columns (L, M, N, O, P, Q, K, S) are calculated fields using SUMIF formulas
- This is a **master tracking workbook** with multiple interconnected sheets

### 2. **Data Characteristics**
- Beginning balance (J) represents opening stock
- Ending balance (P) is calculated from transactions across multiple sheets
- Supply status (Q) uses conditional logic: OUT OF STOCK (0), LOW STOCK (<5), IN STOCK (≥5)
- Unit costs are large numbers (17000, 25000, 19500) - possibly in local currency

### 3. **Additional Sheets Not Loaded**
The file references these other sheets:
- `OUTGOING` - Shipments/withdrawals
- `INCOMING` - Receipts/arrivals
- `RETURNED` - Return transactions
- `WARRANTY PARTS` - Warranty-related items

## Mapping to Current Inventory System

### Direct Matches (Can Import)

| Excel Column | Database Field | Notes |
|--------------|----------------|-------|
| A - PART NUMBER | `sku` | Direct match |
| B - ITEM DESCRIPTION | `name` | Direct match |
| F - CATEGORY | `category` | Direct match |
| H - UOM | `unit` | Direct match |
| I - LOCATION | `warehouse_location_id` | Requires lookup/mapping |
| P - ENDING BALANCE | `quantity` | Use calculated value |
| R - UNIT COST | `price` | Direct match |
| Q - SUPPLY STATUS | *(derived)* | System calculates from low_stock_threshold |

### Additional Fields (Optional Enhancement)

| Excel Column | Potential Use |
|--------------|---------------|
| C - BATCH/SERIAL/LOT | Add `lot_number` field |
| D - EXPIRATION | Add `expiration_date` field for perishables |
| E - CLASSIFICATION | Add `classification` field (SPAREPARTS/SERVICES/etc.) |
| G - VENDOR | Add `vendor` field |
| V - STATUS | Add `status` field (NEW DELIVERY, etc.) |
| W - CLIENT | Add `client` field |
| X - MACHINE | Add `machine` field |
| Y - NOTE | Map to existing `notes` field |
| Z - PO # | Add `po_number` field |
| AA - REMARKS | Append to `notes` field |

### Formula Columns (Skip on Import)
These columns should NOT be imported as they are calculated:
- K - BAL (formula)
- L - OUTGOING (SUMIF from other sheet)
- M - INCOMING (SUMIF from other sheet)
- N - RETURNED (SUMIF from other sheet)
- O - WARRANTY (SUMIF from other sheet)
- P - ENDING BALANCE (formula using J+M+N+O-L)
- Q - SUPPLY STATUS (IF formula based on P)
- S - TOTAL INVENTORY (formula: R*P)

## Recommendations

### Option 1: Basic Import (Recommended First Step)
Import only core inventory data:
- Map columns A, B, F, H, I, P, R
- Use column P (ENDING BALANCE) as the quantity
- Skip formula columns
- Create Excel import feature in existing system

**Advantages:**
- Quick implementation
- Uses existing database schema
- Maintains current functionality

**Implementation Steps:**
1. Extend `ProcessInventoryImport` job to handle .xls/.xlsx files
2. Map columns A→sku, B→name, F→category, H→unit, P→quantity, R→price, I→location
3. Handle location lookup/creation dynamically
4. Add validation for numeric fields

### Option 2: Enhanced Import with Additional Fields
Extend database schema to capture more fields:
- Add migrations for: vendor, classification, po_number, expiration_date, lot_number, client, machine
- Import columns: A, B, C, D, E, F, G, H, I, P, R, V, W, X, Y, Z, AA
- Enhance inventory model with new relationships

**Advantages:**
- Full data fidelity
- Better tracking capabilities
- Matches Excel functionality

**Implementation Steps:**
1. Create migration adding new columns to `inventories` table
2. Update Inventory model with new fillable fields
3. Extend import job with column mapping
4. Update UI to display new fields (optional)

### Option 3: Multi-Sheet Import System
Build comprehensive system importing all related sheets:
- Import MASTER FILE, OUTGOING, INCOMING, RETURNED, WARRANTY PARTS sheets
- Create transaction tables for incoming/outgoing/returned
- Replicate Excel formula logic in database

**Advantages:**
- Complete system migration
- Transaction history tracking
- Audit trail

**Challenges:**
- Complex implementation
- Requires significant schema changes
- May duplicate existing Laravel functionality

## Recommended Immediate Action

**Start with Option 1 - Basic Import:**

1. Create Excel import feature that maps:
   - PART NUMBER → sku
   - ITEM DESCRIPTION → name
   - CATEGORY → category
   - UOM → unit
   - LOCATION → warehouse_location_id (lookup)
   - ENDING BALANCE (column P) → quantity
   - UNIT COST → price
   - NOTE → notes

2. Add validation:
   - Skip rows with formula errors
   - Validate numeric fields (P, R)
   - Handle missing locations gracefully

3. Test with MASTERFILE_2025.xls

4. Future enhancement: Add optional fields (vendor, PO#, classification) if needed

## Technical Requirements

### Composer Package
✅ Already installed: `phpoffice/phpspreadsheet` v5.2.0

### Import Job Enhancement
Modify `app/Jobs/ProcessInventoryImport.php`:
- Detect file type (.xls, .xlsx, .csv)
- Use appropriate reader (Xls, Xlsx, or existing CSV logic)
- Map Excel columns to database fields
- Handle formula columns (read calculated values, not formulas)
- Log row-by-row import progress

### Column Mapping Configuration
Create configurable mapping (in controller or config file):
```php
$excelMapping = [
    'A' => 'sku',
    'B' => 'name',
    'F' => 'category',
    'H' => 'unit',
    'I' => 'warehouse_location_id',
    'P' => 'quantity',
    'R' => 'price',
    'Y' => 'notes',
];
```

## Next Steps

1. ✅ PhpSpreadsheet installed
2. ✅ File structure analyzed
3. ⏳ **Decide on import option** (1, 2, or 3)
4. ⏳ Implement Excel import feature
5. ⏳ Test import with MASTERFILE_2025.xls
6. ⏳ Update documentation

---

**Analysis Date**: Generated from MASTERFILE_2025.xls  
**System**: Laravel 12 Inventory Management System  
**Status**: Ready for implementation

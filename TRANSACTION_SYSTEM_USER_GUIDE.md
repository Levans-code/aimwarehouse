# Transaction System - User Guide

## Overview
This system replicates the Excel MASTERFILE_2025.xls workflow where each transaction type (sheet) automatically updates the master inventory balance.

## Transaction Types (Excel Sheets Replicated)

### 1. INCOMING (Green) - Receipt from Supplier
**Purpose**: Record items received from vendors/suppliers  
**URL**: `/inventory/{id}/transactions/incoming/create`  
**Increases Inventory Balance**: ✅ Yes

#### Fields (Excel Columns):
- **Quantity** (Column H) *required*
- **Unit Cost** (Column M)
- **Date Received** (Column O) *required*
- **AIM PO** (Column D) - Purchase Order reference
- **ODOO RR** (Column J) - ODOO Receipt Reference
- **Received By** (Column P)
- **Verified By** (Column Q)
- **DR#** (Column R) - Delivery Receipt
- **Invoice #** (Column S)
- **Remarks** (Column E) - PR number or notes

### 2. OUTGOING (Red) - Shipment to Customer
**Purpose**: Record items shipped to customers/sites  
**URL**: `/inventory/{id}/transactions/outgoing/create`  
**Decreases Inventory Balance**: ✅ Yes

#### Fields (Excel Columns):
- **Quantity** (Column G) *required*
- **Unit Cost** (Column L)
- **Customer** (Column N) *required*
- **Location** (Column O)
- **Date** (Column P) *required*
- **Serial #** (Column Q)
- **PO#** (Column I) - Customer Purchase Order
- **DR#** (Column R) - Delivery Receipt
- **ODOO#** (Column J) - ODOO Reference
- **Requested By** (Column S)
- **Remarks**

**⚠️ Low Stock Warning**: System alerts if current stock < 5 units

### 3. RETURNED (Blue) - Return from Field
**Purpose**: Record items returned from customers/sites  
**URL**: `/inventory/{id}/transactions/returned/create`  
**Increases Inventory Balance**: ✅ Yes

#### Fields (Excel Columns):
- **Quantity** (Column G) *required*
- **Unit Cost** (Column K)
- **Customer** (Column M) *required* - who returned it
- **Location** (Column N)
- **Serial #** (Column O)
- **Transmittal #** (Column Q)
- **Original Date** (Column P) - when originally sent
- **Returned Date** (Column R) *required* - when returned
- **Purpose** (Column T) - REPLACED/REPAIR/DEFECTIVE
- **Remarks** (Column U)

**📊 Ageing Days**: System auto-calculates (Column S) from date difference

### 4. WARRANTY PARTS (Purple) - Warranty Replacement
**Purpose**: Record warranty replacements received from suppliers  
**URL**: `/inventory/{id}/transactions/warranty/create`  
**Increases Inventory Balance**: ✅ Yes

#### Fields (Excel Columns):
- **Quantity** (Column G) *required*
- **Unit Cost** (Column J)
- **Date Received** (Column K) *required*
- **Customer** (Column L) - original customer
- **Location** (Column M)
- **Batch #** (Column N) - manufacturing batch
- **Expiration Date** (Column O)
- **Remarks** - RMA number, warranty details

**🛡️ Purpose**: Add back defective items replaced under warranty

---

## Automatic Calculations (Replicating Excel Formulas)

### Master Inventory Balance (Column P in MASTER FILE)
```
ENDING BALANCE = Beginning Balance + Incoming + Returned + Warranty - Outgoing
```

### Supply Status (Column Q in MASTER FILE)
- **OUT OF STOCK** (Red): Balance = 0
- **LOW STOCK** (Yellow): Balance < 5
- **IN STOCK** (Green): Balance ≥ 5

### Total Value (Column S in MASTER FILE)
```
Total Value = Unit Price × Ending Balance
```

---

## How To Use

### Adding a Transaction
1. Navigate to inventory item details
2. Click "View Transactions" or go to `/inventory/{id}/transactions`
3. Choose transaction type button (Incoming/Outgoing/Returned/Warranty)
4. Fill out the form (fields match Excel columns)
5. Click submit
6. **System automatically updates inventory balance**

### Transaction History
View all transactions for an item at `/inventory/{id}/transactions`
- See complete history with dates
- Filter by transaction type
- View calculations in real-time

### Deleting a Transaction
Delete a transaction to reverse its effect on inventory
- Balance automatically recalculates
- All related formulas update

---

## Excel Column Reference

### Quick Lookup Table
| Excel Sheet | Our Page | URL |
|------------|----------|-----|
| INCOMING | Incoming Transactions | `/inventory/{id}/transactions/incoming/create` |
| OUTGOING | Outgoing Transactions | `/inventory/{id}/transactions/outgoing/create` |
| RETURNED | Return Transactions | `/inventory/{id}/transactions/returned/create` |
| WARRANTY PARTS | Warranty Transactions | `/inventory/{id}/transactions/warranty/create` |
| MASTER FILE | Inventory Details | `/inventory/{id}` |

### Master File Columns
- **Column J**: Beginning Balance (manually set)
- **Column L**: OUTGOING (sum from OUTGOING sheet)
- **Column M**: INCOMING (sum from INCOMING sheet)
- **Column N**: RETURNED (sum from RETURNED sheet)
- **Column O**: WARRANTY (sum from WARRANTY PARTS sheet)
- **Column P**: ENDING BALANCE (calculated: J + M + N + O - L)
- **Column Q**: SUPPLY STATUS (calculated: based on Column P)
- **Column S**: TOTAL VALUE (calculated: Unit Price × Column P)

---

## Tips

### Data Entry Best Practices
1. **Always enter dates** - Required for tracking and ageing calculations
2. **Use consistent customer names** - Makes reporting easier
3. **Fill in reference numbers** - PO#, DR#, ODOO# for traceability
4. **Add remarks** - Context helps future reference

### Verification
After each transaction:
- Check inventory balance updated correctly
- Verify supply status reflects new balance
- Confirm total value recalculated

### Error Handling
If transaction fails:
- Check required fields (marked with *)
- Verify quantity is valid number
- Ensure dates are in correct format
- Check low stock warnings for outgoing

---

## System Architecture

### Backend (Laravel)
- **Models**: `InventoryTransaction`, `Inventory`
- **Service**: `InventoryTransactionService` (business logic)
- **Controller**: `InventoryTransactionController` (8 methods for 4 transaction types)
- **Calculations**: Automatic via Laravel relationships and observers

### Database
- **Table**: `inventory_transactions` (stores all transaction types)
- **Type enum**: incoming, outgoing, returned, warranty
- **Foreign key**: Links to `inventories` table

### Frontend (React + Inertia.js)
- **4 separate form pages** - one per transaction type
- **Color-coded** - matches Excel for easy recognition
- **Excel column references** - shown at bottom of each form
- **Real-time validation** - prevents invalid data

---

## Troubleshooting

### Balance not updating
1. Check transaction was saved successfully
2. Verify transaction type is correct
3. Refresh the inventory page
4. Check logs for calculation errors

### Form validation errors
- Quantity must be positive integer
- Required fields must be filled
- Dates must be valid format
- Unit cost must be non-negative decimal

### Low stock warnings
- Warning appears when stock < 5 after transaction
- Review outgoing transactions if unexpected
- Check if returns/warranty parts are pending

---

## Future Enhancements
- [ ] Services tracking (SERVICES sheet)
- [ ] Parts Out tracking (PARTS OUT sheet)
- [ ] Expired Items tracking (EXPIRED ITEMS sheet)
- [ ] Dropship tracking (DROPSHIP sheet)
- [ ] Batch import from Excel
- [ ] Export to Excel with formulas
- [ ] Transaction approval workflow
- [ ] Email notifications for low stock
- [ ] Advanced reporting dashboard
- [ ] Transaction history export

---

## Support
For issues or questions, contact the development team or refer to the system documentation.

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class InventoryTransaction extends Model
{
    use HasFactory;

    protected $fillable = [
        'type',
        'inventory_id',
        'reference_number',
        'quantity',
        'unit_cost',
        'total_cost',
        'transaction_date',
        'requested_by',
        'received_by',
        'verified_by',
        'customer',
        'location',
        'dr_number',
        'invoice_number',
        'odoo_reference',
        'transmittal_number',
        'purpose',
        'machine_details',
        'ageing_days',
        'returned_date',
        'remarks',
    ];

    protected $casts = [
        'transaction_date' => 'date',
        'returned_date' => 'date',
        'unit_cost' => 'decimal:2',
        'total_cost' => 'decimal:2',
    ];

    /**
     * Transaction types matching Excel sheets
     */
    const TYPE_INCOMING = 'INCOMING';
    const TYPE_OUTGOING = 'OUTGOING';
    const TYPE_RETURNED = 'RETURNED';
    const TYPE_WARRANTY = 'WARRANTY';
    const TYPE_EXPIRED = 'EXPIRED';
    const TYPE_DROPSHIP = 'DROPSHIP';
    const TYPE_PARTS_OUT = 'PARTS_OUT';

    public function inventory(): BelongsTo
    {
        return $this->belongsTo(Inventory::class);
    }

    /**
     * Scope for incoming transactions
     */
    public function scopeIncoming($query)
    {
        return $query->where('type', self::TYPE_INCOMING);
    }

    /**
     * Scope for outgoing transactions
     */
    public function scopeOutgoing($query)
    {
        return $query->where('type', self::TYPE_OUTGOING);
    }

    /**
     * Scope for returned transactions
     */
    public function scopeReturned($query)
    {
        return $query->where('type', self::TYPE_RETURNED);
    }

    /**
     * Scope for warranty transactions
     */
    public function scopeWarranty($query)
    {
        return $query->where('type', self::TYPE_WARRANTY);
    }

    /**
     * Get formatted type for display
     */
    public function getTypeDisplayAttribute(): string
    {
        return match($this->type) {
            self::TYPE_INCOMING => 'Incoming Receipt',
            self::TYPE_OUTGOING => 'Outgoing Shipment',
            self::TYPE_RETURNED => 'Customer Return',
            self::TYPE_WARRANTY => 'Warranty Part',
            self::TYPE_EXPIRED => 'Expired/Disposed',
            self::TYPE_DROPSHIP => 'Drop Shipment',
            self::TYPE_PARTS_OUT => 'Parts Out',
            default => $this->type,
        };
    }

    /**
     * Calculate ageing days for returns
     */
    public function calculateAgeingDays(): int
    {
        if ($this->type === self::TYPE_RETURNED && $this->returned_date && $this->transaction_date) {
            return \Carbon\Carbon::parse($this->transaction_date)->diffInDays(\Carbon\Carbon::parse($this->returned_date));
        }
        return 0;
    }
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Delivery extends Model
{
    protected $fillable = [
        'order_number',
        'delivery_type',
        'client_purchase_order_id',
        'supplier_purchase_order_id',
        'party_name',
        'status',
        'delivery_date',
        'actual_delivery_date',
        'customer_name',
        'customer_address',
        'latitude',
        'longitude',
        'driver_name',
        'vehicle_number',
        'items',
        'notes',
        // Excel ODOO RR fields
        'odoo_rr_number',
        'so_number',
        'rr_date',
        'dr_date',
        'delivery_date_to_customer',
        'aim_po',
        'principal_supplier',
        'supplier_invoice',
        'customer_po_number',
        'customer_po_date',
        'dr_number',
        'si_number',
        'vat_amount',
        'vat_ex',
        'amount_with_vat',
        'sales_categorization',
        'part_number',
        'items_description',
        'driver',
        'no_of_days',
    ];

    protected $casts = [
        'delivery_date' => 'datetime',
        'actual_delivery_date' => 'datetime',
        'rr_date' => 'date',
        'dr_date' => 'date',
        'delivery_date_to_customer' => 'date',
        'customer_po_date' => 'date',
        'items' => 'array',
        'vat_amount' => 'decimal:2',
        'vat_ex' => 'decimal:2',
        'amount_with_vat' => 'decimal:2',
        'no_of_days' => 'integer',
    ];

    protected $appends = ['calculated_vat', 'calculated_vat_ex', 'calculated_days'];

    // Relationships
    public function clientPurchaseOrder()
    {
        return $this->belongsTo(ClientPurchaseOrder::class);
    }

    public function supplierPurchaseOrder()
    {
        return $this->belongsTo(SupplierPurchaseOrder::class);
    }

    // Scopes
    public function scopeIncoming($query)
    {
        return $query->where('delivery_type', 'incoming');
    }

    public function scopeOutgoing($query)
    {
        return $query->where('delivery_type', 'outgoing');
    }

    public function scopePending($query)
    {
        return $query->where('status', 'pending');
    }

    public function scopeInTransit($query)
    {
        return $query->where('status', 'in_transit');
    }

    // Calculated Accessors (matching Excel formulas)
    public function getCalculatedVatAttribute()
    {
        // Formula: =Q-P (amount_with_vat - vat_ex)
        if ($this->amount_with_vat && $this->vat_ex) {
            return round($this->amount_with_vat - $this->vat_ex, 2);
        }
        return $this->vat_amount;
    }

    public function getCalculatedVatExAttribute()
    {
        // Formula: =Q/1.12 (amount_with_vat / 1.12)
        if ($this->amount_with_vat) {
            return round($this->amount_with_vat / 1.12, 2);
        }
        return $this->vat_ex;
    }

    public function getCalculatedDaysAttribute()
    {
        // Formula: =N-D (delivery_date_to_customer - rr_date)
        if ($this->delivery_date_to_customer && $this->rr_date) {
            return $this->delivery_date_to_customer->diffInDays($this->rr_date);
        }
        return $this->no_of_days;
    }

    // Auto-calculate VAT before saving
    protected static function boot()
    {
        parent::boot();

        static::saving(function ($delivery) {
            if ($delivery->amount_with_vat) {
                $delivery->vat_ex = round($delivery->amount_with_vat / 1.12, 2);
                $delivery->vat_amount = round($delivery->amount_with_vat - $delivery->vat_ex, 2);
            }

            if ($delivery->delivery_date_to_customer && $delivery->rr_date) {
                $delivery->no_of_days = $delivery->delivery_date_to_customer->diffInDays($delivery->rr_date);
            }
        });
    }
}

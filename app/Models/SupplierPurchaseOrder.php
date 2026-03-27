<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SupplierPurchaseOrder extends Model
{
    protected $fillable = [
        'po_number',
        'supplier_name',
        'status',
        'expected_delivery_date',
        'remarks',
    ];

    protected $casts = [
        'expected_delivery_date' => 'date',
    ];

    public function items(): HasMany
    {
        return $this->hasMany(SupplierPurchaseOrderItem::class);
    }

    public function getTotalAmountAttribute(): float
    {
        return $this->items->sum('total');
    }

    public function getTotalItemsAttribute(): int
    {
        return $this->items->count();
    }

    public function getTotalQuantityAttribute(): int
    {
        return $this->items->sum('quantity');
    }

    public function getTotalReceivedAttribute(): int
    {
        return $this->items->sum('quantity_received');
    }
}

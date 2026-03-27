<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ClientPurchaseOrderClient extends Model
{
    protected $fillable = [
        'client_purchase_order_id',
        'client_name',
        'client_po_number',
    ];

    public function purchaseOrder(): BelongsTo
    {
        return $this->belongsTo(ClientPurchaseOrder::class, 'client_purchase_order_id');
    }

    public function items(): HasMany
    {
        return $this->hasMany(ClientPurchaseOrderItem::class);
    }

    public function getTotalAttribute(): float
    {
        return $this->items->sum('total');
    }
}

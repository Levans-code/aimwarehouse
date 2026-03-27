<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @deprecated This model is deprecated. Use ClientPurchaseOrderClient instead.
 * Kept for backward compatibility with old migrations.
 * Table: purchase_order_clients was renamed to client_purchase_order_clients
 */
class PurchaseOrderClient extends Model
{
    protected $fillable = [
        'purchase_order_id',
        'client_name',
        'client_po_number',
    ];

    public function purchaseOrder(): BelongsTo
    {
        return $this->belongsTo(PurchaseOrder::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(PurchaseOrderItem::class);
    }

    public function getTotalAttribute(): float
    {
        return $this->items->sum('total');
    }
}

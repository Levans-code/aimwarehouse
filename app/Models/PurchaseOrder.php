<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @deprecated This model is deprecated. Use ClientPurchaseOrder instead.
 * Kept for backward compatibility with old migrations.
 * Table: purchase_orders was renamed to client_purchase_orders
 */
class PurchaseOrder extends Model
{
    protected $fillable = [
        'po_number',
        'status',
        'expected_delivery_date',
    ];

    protected $casts = [
        'expected_delivery_date' => 'datetime',
    ];

    public function clients(): HasMany
    {
        return $this->hasMany(PurchaseOrderClient::class);
    }

    public function getTotalAmountAttribute(): float
    {
        return $this->clients->sum(function ($client) {
            return $client->items->sum('total');
        });
    }

    public function getTotalItemsAttribute(): int
    {
        return $this->clients->sum(function ($client) {
            return $client->items->count();
        });
    }
}

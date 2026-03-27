<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @deprecated This model is deprecated. Use ClientPurchaseOrderItem instead.
 * Kept for backward compatibility with old migrations.
 * Table: purchase_order_items was renamed to client_purchase_order_items
 */
class PurchaseOrderItem extends Model
{
    protected $fillable = [
        'purchase_order_client_id',
        'inventory_id',
        'quantity',
        'quantity_on_hand',
        'quantity_to_receive',
        'unit_price',
        'total',
    ];

    protected $casts = [
        'unit_price' => 'decimal:2',
        'total' => 'decimal:2',
    ];

    public function client(): BelongsTo
    {
        return $this->belongsTo(PurchaseOrderClient::class, 'purchase_order_client_id');
    }

    public function inventory(): BelongsTo
    {
        return $this->belongsTo(Inventory::class);
    }
}

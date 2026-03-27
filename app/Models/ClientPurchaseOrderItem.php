<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ClientPurchaseOrderItem extends Model
{
    protected $fillable = [
        'client_purchase_order_client_id',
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
        return $this->belongsTo(ClientPurchaseOrderClient::class, 'client_purchase_order_client_id');
    }

    public function inventory(): BelongsTo
    {
        return $this->belongsTo(Inventory::class);
    }
}

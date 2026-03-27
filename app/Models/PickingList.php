<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PickingList extends Model
{
    protected $fillable = [
        'picking_list_number',
        'client_purchase_order_id',
        'delivery_id',
        'status',
        'assigned_to_user_id',
        'started_at',
        'completed_at',
        'notes',
    ];

    protected $casts = [
        'started_at' => 'datetime',
        'completed_at' => 'datetime',
    ];

    public function clientPurchaseOrder(): BelongsTo
    {
        return $this->belongsTo(ClientPurchaseOrder::class);
    }

    public function delivery(): BelongsTo
    {
        return $this->belongsTo(Delivery::class);
    }

    public function assignedTo(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_to_user_id');
    }

    public function items(): HasMany
    {
        return $this->hasMany(PickingListItem::class);
    }

    public function getTotalItemsAttribute(): int
    {
        return $this->items()->sum('quantity_requested');
    }

    public function getTotalPickedAttribute(): int
    {
        return $this->items()->sum('quantity_picked');
    }

    public function getProgressPercentageAttribute(): float
    {
        $total = $this->getTotalItemsAttribute();
        if ($total == 0) return 0;
        return ($this->getTotalPickedAttribute() / $total) * 100;
    }
}

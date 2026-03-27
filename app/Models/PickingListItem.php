<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PickingListItem extends Model
{
    protected $fillable = [
        'picking_list_id',
        'inventory_id',
        'quantity_requested',
        'quantity_picked',
        'from_bin_location',
        'is_picked',
        'picked_at',
        'picked_barcode',
        'notes',
    ];

    protected $casts = [
        'is_picked' => 'boolean',
        'picked_at' => 'datetime',
    ];

    public function pickingList(): BelongsTo
    {
        return $this->belongsTo(PickingList::class);
    }

    public function inventory(): BelongsTo
    {
        return $this->belongsTo(Inventory::class);
    }

    public function getRemainingQuantityAttribute(): int
    {
        return $this->quantity_requested - $this->quantity_picked;
    }
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PutawayTaskItem extends Model
{
    protected $fillable = [
        'putaway_task_id',
        'inventory_id',
        'quantity_to_putaway',
        'quantity_putaway',
        'to_bin_location',
        'to_zone',
        'to_aisle',
        'to_rack',
        'to_shelf',
        'is_putaway',
        'putaway_at',
        'scanned_barcode',
        'notes',
    ];

    protected $casts = [
        'is_putaway' => 'boolean',
        'putaway_at' => 'datetime',
    ];

    public function putawayTask(): BelongsTo
    {
        return $this->belongsTo(PutawayTask::class);
    }

    public function inventory(): BelongsTo
    {
        return $this->belongsTo(Inventory::class);
    }

    public function getRemainingQuantityAttribute(): int
    {
        return $this->quantity_to_putaway - $this->quantity_putaway;
    }
}

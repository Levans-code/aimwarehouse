<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PutawayTask extends Model
{
    protected $fillable = [
        'putaway_task_number',
        'supplier_purchase_order_id',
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

    public function supplierPurchaseOrder(): BelongsTo
    {
        return $this->belongsTo(SupplierPurchaseOrder::class);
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
        return $this->hasMany(PutawayTaskItem::class);
    }

    public function getTotalItemsAttribute(): int
    {
        return $this->items()->sum('quantity_to_putaway');
    }

    public function getTotalPutawayAttribute(): int
    {
        return $this->items()->sum('quantity_putaway');
    }

    public function getProgressPercentageAttribute(): float
    {
        $total = $this->getTotalItemsAttribute();
        if ($total == 0) return 0;
        return ($this->getTotalPutawayAttribute() / $total) * 100;
    }
}

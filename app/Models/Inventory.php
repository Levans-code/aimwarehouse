<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Casts\Attribute;

class Inventory extends Model
{
    use HasFactory;

    protected $fillable = [
        'sku',
        'barcode',
        'qr_code',
        'name',
        'description',
        'category',
        'classification',
        'vendor',
        'batch_serial_lot',
        'expiration_date',
        'quantity',
        'allocated_quantity',
        'incoming_quantity',
        'beginning_balance',
        'unit',
        'unit_price',
        'total_value',
        'min_stock_level',
        'supply_status',
        'location_id',
        'bin_location',
        'zone',
        'aisle',
        'rack',
        'shelf',
        'notes',
        'status',
        'po_number',
        'client',
        'machine',
        'remarks',
    ];

    protected $casts = [
        'quantity' => 'integer',
        'allocated_quantity' => 'integer',
        'incoming_quantity' => 'integer',
        'beginning_balance' => 'integer',
        'min_stock_level' => 'integer',
        'unit_price' => 'decimal:2',
        'total_value' => 'decimal:2',
        'expiration_date' => 'date',
    ];

    /**
     * Scope a query to items matching search query (sku or name) and optional category.
     */
    public function scopeSearch($query, ?string $q)
    {
        if (! $q) {
            return $query;
        }

        $like = '%' . trim($q) . '%';

        return $query->where(function ($q) use ($like) {
            $q->where('sku', 'like', $like)
              ->orWhere('name', 'like', $like)
              ->orWhere('category', 'like', $like);
        });
    }

    /**
     * Scope low stock items (quantity <= min_stock_level).
     */
    public function scopeLowStock($query)
    {
        return $query->whereColumn('quantity', '<=', 'min_stock_level');
    }

    public function location(): BelongsTo
    {
        return $this->belongsTo(WarehouseLocation::class, 'location_id');
    }

    /**
     * Get all transactions for this inventory item
     */
    public function transactions(): HasMany
    {
        return $this->hasMany(InventoryTransaction::class);
    }

    /**
     * Get incoming transactions
     */
    public function incomingTransactions(): HasMany
    {
        return $this->transactions()->where('type', InventoryTransaction::TYPE_INCOMING);
    }

    /**
     * Get outgoing transactions
     */
    public function outgoingTransactions(): HasMany
    {
        return $this->transactions()->where('type', InventoryTransaction::TYPE_OUTGOING);
    }

    /**
     * Get returned transactions
     */
    public function returnedTransactions(): HasMany
    {
        return $this->transactions()->where('type', InventoryTransaction::TYPE_RETURNED);
    }

    /**
     * Get warranty transactions
     */
    public function warrantyTransactions(): HasMany
    {
        return $this->transactions()->where('type', InventoryTransaction::TYPE_WARRANTY);
    }

    /**
     * Calculate ending balance from transactions (Excel formula logic)
     * Ending Balance = Beginning + Incoming + Returned + Warranty - Outgoing
     */
    public function calculateEndingBalance(): int
    {
        // Use eager loaded relationships if available to avoid N+1 queries
        if ($this->relationLoaded('incomingTransactions') && 
            $this->relationLoaded('outgoingTransactions') &&
            $this->relationLoaded('returnedTransactions') &&
            $this->relationLoaded('warrantyTransactions')) {
            
            $incoming = $this->incomingTransactions->sum('quantity');
            $outgoing = $this->outgoingTransactions->sum('quantity');
            $returned = $this->returnedTransactions->sum('quantity');
            $warranty = $this->warrantyTransactions->sum('quantity');
        } else {
            $incoming = $this->incomingTransactions()->sum('quantity');
            $outgoing = $this->outgoingTransactions()->sum('quantity');
            $returned = $this->returnedTransactions()->sum('quantity');
            $warranty = $this->warrantyTransactions()->sum('quantity');
        }

        return $this->beginning_balance + $incoming + $returned + $warranty - $outgoing;
    }

    /**
     * Calculate supply status (Excel formula logic)
     * OUT OF STOCK if quantity = 0
     * LOW STOCK if quantity < 5 (or min_stock_level)
     * IN STOCK otherwise
     */
    public function calculateSupplyStatus(): string
    {
        $quantity = $this->quantity;
        $threshold = $this->min_stock_level ?? 5;

        if ($quantity == 0) {
            return 'OUT OF STOCK';
        } elseif ($quantity < $threshold) {
            return 'LOW STOCK';
        } else {
            return 'IN STOCK';
        }
    }

    /**
     * Calculate total inventory value
     */
    public function calculateTotalValue(): float
    {
        return $this->quantity * $this->unit_price;
    }

    /**
     * Update calculated fields (run after transaction changes)
     */
    public function updateCalculatedFields(): void
    {
        $this->quantity = $this->calculateEndingBalance();
        $this->supply_status = $this->calculateSupplyStatus();
        $this->attributes['total_value'] = $this->calculateTotalValue();
        $this->saveQuietly();
    }

    /**
     * Get available quantity (stock - allocated)
     */
    public function getAvailableQuantityAttribute(): int
    {
        return max(0, $this->quantity - $this->allocated_quantity);
    }

    /**
     * Get expected quantity after receiving incoming stock
     */
    public function getExpectedQuantityAttribute(): int
    {
        return $this->quantity + $this->incoming_quantity;
    }

    /**
     * Get full location string
     */
    public function getFullLocationAttribute(): string
    {
        $parts = array_filter([
            $this->location?->name,
            $this->zone,
            $this->aisle,
            $this->rack,
            $this->shelf,
            $this->bin_location,
        ]);

        return implode(' > ', $parts);
    }

    /**
     * Picking lists for this inventory
     */
    public function pickingListItems(): HasMany
    {
        return $this->hasMany(\App\Models\PickingListItem::class);
    }

    /**
     * Putaway tasks for this inventory
     */
    public function putawayTaskItems(): HasMany
    {
        return $this->hasMany(\App\Models\PutawayTaskItem::class);
    }

    /**
     * Material tags for this inventory
     */
    public function materialTags(): HasMany
    {
        return $this->hasMany(\App\Models\MaterialTag::class);
    }
}

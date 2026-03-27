<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MaterialTag extends Model
{
    protected $fillable = [
        'inventory_id',
        'tag_number',
        'barcode',
        'qr_code',
        'quantity_on_tag',
        'batch_number',
        'printed_date',
        'printed_by_user_id',
        'status',
    ];

    protected $casts = [
        'printed_date' => 'date',
    ];

    public function inventory(): BelongsTo
    {
        return $this->belongsTo(Inventory::class);
    }

    public function printedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'printed_by_user_id');
    }

    /**
     * Generate unique tag number
     */
    public static function generateTagNumber(): string
    {
        $prefix = 'MT';
        $date = now()->format('Ymd');
        $lastTag = self::whereDate('created_at', today())
            ->orderBy('id', 'desc')
            ->first();
        
        $sequence = $lastTag ? ((int) substr($lastTag->tag_number, -4)) + 1 : 1;
        
        return sprintf('%s-%s-%04d', $prefix, $date, $sequence);
    }

    /**
     * Generate barcode from tag number
     */
    public static function generateBarcode(string $tagNumber): string
    {
        return 'BC' . str_replace('-', '', $tagNumber);
    }
}

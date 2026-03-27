<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class InventoryService extends Model
{
    use HasFactory;

    protected $fillable = [
        'description',
        'quantity',
        'classification',
        'category',
        'uom',
        'customer',
        'location',
        'customer_po_number',
        'customer_po_date',
        'dr_number',
        'si_number',
        'invoice_date',
        'vat_amount',
        'vat_exclusive',
        'amount_with_vat',
        'delivery_date',
        'driver',
        'remarks',
    ];

    protected $casts = [
        'customer_po_date' => 'date',
        'invoice_date' => 'date',
        'delivery_date' => 'date',
        'vat_amount' => 'decimal:2',
        'vat_exclusive' => 'decimal:2',
        'amount_with_vat' => 'decimal:2',
    ];

    /**
     * Calculate 12% VAT from total amount
     */
    public static function calculateVAT(float $amountWithVat): array
    {
        $vatExclusive = $amountWithVat / 1.12;
        $vatAmount = $amountWithVat - $vatExclusive;
        
        return [
            'vat_amount' => round($vatAmount, 2),
            'vat_exclusive' => round($vatExclusive, 2),
        ];
    }

    /**
     * Automatically calculate VAT when amount is set
     */
    public function setAmountWithVatAttribute($value)
    {
        $this->attributes['amount_with_vat'] = $value;
        
        if ($value) {
            $vat = self::calculateVAT($value);
            $this->attributes['vat_amount'] = $vat['vat_amount'];
            $this->attributes['vat_exclusive'] = $vat['vat_exclusive'];
        }
    }
}

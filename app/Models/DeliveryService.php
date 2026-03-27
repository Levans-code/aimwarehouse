<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DeliveryService extends Model
{
    protected $fillable = [
        'no',
        'service_description',
        'customer_name',
        'customer_po_number',
        'customer_po_date',
        'dr_number',
        'si_number',
        'invoice_date',
        'vat_amount',
        'vat_ex',
        'amount_with_vat',
        'delivery_date',
        'driver',
        'status',
        'notes',
    ];

    protected $casts = [
        'customer_po_date' => 'date',
        'invoice_date' => 'date',
        'delivery_date' => 'date',
        'vat_amount' => 'decimal:2',
        'vat_ex' => 'decimal:2',
        'amount_with_vat' => 'decimal:2',
        'no' => 'integer',
    ];

    // Auto-calculate VAT
    protected static function boot()
    {
        parent::boot();

        static::saving(function ($service) {
            if ($service->amount_with_vat) {
                $service->vat_ex = round($service->amount_with_vat / 1.12, 2);
                $service->vat_amount = round($service->amount_with_vat - $service->vat_ex, 2);
            }
        });
    }
}

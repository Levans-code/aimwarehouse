<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DeliveryPullout extends Model
{
    protected $fillable = [
        'no',
        'odoo_reference',
        'so_number',
        'request_date',
        'requested_by',
        'reason',
        'items',
        'status',
        'notes',
    ];

    protected $casts = [
        'request_date' => 'date',
        'no' => 'integer',
    ];
}

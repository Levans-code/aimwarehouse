<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DeliveryRehab extends Model
{
    protected $fillable = [
        'no',
        'rehab_pullout',
        'date',
        'requested_by',
        'reason_purpose',
        'items',
        'status',
        'expected_return_date',
        'actual_return_date',
        'notes',
    ];

    protected $casts = [
        'date' => 'date',
        'expected_return_date' => 'date',
        'actual_return_date' => 'date',
        'no' => 'integer',
    ];
}

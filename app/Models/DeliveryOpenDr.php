<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DeliveryOpenDr extends Model
{
    protected $fillable = [
        'no',
        'date',
        'customer',
        'purpose',
        'requested_by',
        'dr_number',
        'items',
        'status',
        'expected_close_date',
        'actual_close_date',
        'notes',
    ];

    protected $casts = [
        'date' => 'date',
        'expected_close_date' => 'date',
        'actual_close_date' => 'date',
        'no' => 'integer',
    ];
}

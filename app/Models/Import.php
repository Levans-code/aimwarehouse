<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Import extends Model
{
    use HasFactory;

    protected $table = 'imports';

    protected $fillable = [
        'path',
        'original_name',
        'created_by',
        'status',
        'created_count',
        'updated_count',
        'error_count',
        'errors',
        'processed_at',
    ];

    protected $casts = [
        'errors' => 'array',
        'processed_at' => 'datetime',
    ];
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class WarehouseLocation extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'location_barcode',
        'address',
        'latitude',
        'longitude',
    ];

    public function inventories(): HasMany
    {
        return $this->hasMany(Inventory::class, 'location_id');
    }
}

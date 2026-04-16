<?php

namespace App\Models;

use App\Models\Asset; 
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Room extends Model
{
    use HasFactory;

    protected $fillable = ['name', 'code', 'description'];

    public function assets(): HasMany
    {
        return $this->hasMany(Asset::class);
    }

    // Hitung total aset per kondisi
    public function assetCountByCondition(string $condition): int
    {
        return $this->assets()->where('condition', $condition)->count();
    }
}
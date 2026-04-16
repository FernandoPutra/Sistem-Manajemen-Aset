<?php

namespace App\Models;

 
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Asset extends Model
{
    use HasFactory;

    protected $fillable = [
        'room_id',
        'category_id',
        'item_code',
        'item_name',
        'brand',
        'purchase_year',
        'condition',
        'photo_url',
        'last_checked_at',
    ];

    protected $casts = [
        'last_checked_at' => 'datetime',
        'purchase_year'   => 'integer',
    ];

    // ── Relasi ──────────────────────────────────────────────────
    public function room()
    {
        return $this->belongsTo(Room::class);
    }

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function logs()
    {
        return $this->hasMany(AssetLog::class)->latest();
    }

    // ── Helper: usia barang ──────────────────────────────────────
    public function getAgeAttribute(): int
    {
        return now()->year - $this->purchase_year;
    }

    // ── Auto-generate item_code ──────────────────────────────────
    // Format: [KODE_RUANG]-[2digit tahun]-[KODE_KATEGORI][urutan 2digit]
    // Contoh: KTU-19-ELK01
    public static function generateCode(Room $room, Category $category, int $purchaseYear): string
    {
        $roomCode  = strtoupper($room->code);
        $catCode   = strtoupper($category->code);
        $yearShort = substr((string) $purchaseYear, -2); // ambil 2 digit terakhir

        // Hitung berapa aset dengan prefix yang sama sudah ada
        $prefix = "{$roomCode}-{$yearShort}-{$catCode}";
        $count  = self::where('item_code', 'like', "{$prefix}%")->count();
        $seq    = str_pad($count + 1, 2, '0', STR_PAD_LEFT); // 01, 02, ...

        return "{$prefix}{$seq}";
    }
}
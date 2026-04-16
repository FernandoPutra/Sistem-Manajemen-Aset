<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Room;
use App\Models\Category;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // ── Users ─────────────────────────────────────────────
        User::create([
            'name'     => 'Super Administrator',
            'username' => 'superadmin',
            'password' => Hash::make('Admin@123'),
            'role'     => 'SUPER_ADMIN',
        ]);

        User::create([
            'name'     => 'Operator Inventaris',
            'username' => 'operator',
            'password' => Hash::make('Operator@123'),
            'role'     => 'OPERATOR',
        ]);

        // ── Ruangan ───────────────────────────────────────────
        $rooms = [
            ['name' => 'Ruang Kepala',          'code' => 'RKP', 'description' => 'Ruang Kepala BPPMHKP'],
            ['name' => 'Ruang Tata Usaha',       'code' => 'KTU', 'description' => 'Ruang Kepala Tata Usaha'],
            ['name' => 'Ruang Rapat',            'code' => 'RRP', 'description' => 'Ruang Rapat Utama'],
            ['name' => 'Ruang Pelayanan',        'code' => 'PLY', 'description' => 'Ruang Pelayanan Publik'],
            ['name' => 'Gudang',                 'code' => 'GDG', 'description' => 'Gudang Penyimpanan'],
            ['name' => 'Laboratorium',           'code' => 'LAB', 'description' => 'Laboratorium Penelitian'],
        ];

        foreach ($rooms as $room) {
            Room::create($room);
        }

        // ── Kategori ──────────────────────────────────────────
        $categories = [
            ['name' => 'Furnitur',       'code' => 'FRN'],
            ['name' => 'Elektronik',     'code' => 'ELK'],
            ['name' => 'Alat Tulis Kantor', 'code' => 'ATK'],
            ['name' => 'Peralatan Lab',  'code' => 'LAB'],
            ['name' => 'Kendaraan',      'code' => 'KDR'],
            ['name' => 'Lain-lain',      'code' => 'LLN'],
        ];

        foreach ($categories as $cat) {
            Category::create($cat);
        }
    }
}
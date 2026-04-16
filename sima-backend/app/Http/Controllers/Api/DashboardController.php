<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Asset;
use App\Models\Room;
use App\Models\Category;

class DashboardController extends Controller
{
    public function index()
    {
        $totalAssets    = Asset::count();
        $goodCondition  = Asset::where('condition', 'Baik')->count();
        $minorDamage    = Asset::where('condition', 'Rusak Ringan')->count();
        $majorDamage    = Asset::where('condition', 'Rusak Berat')->count();
        $totalRooms     = Room::count();
        $totalCategories = Category::count();

        // Aset per ruangan
        $assetsByRoom = Room::withCount('assets')
            ->orderByDesc('assets_count')
            ->get()
            ->map(fn($r) => [
                'room'  => $r->name,
                'code'  => $r->code,
                'count' => $r->assets_count,
            ]);

        // Aset per kondisi per ruangan (untuk chart)
        $conditionByRoom = Room::with('assets')->get()->map(function ($room) {
            return [
                'room'         => $room->name,
                'Baik'         => $room->assets->where('condition', 'Baik')->count(),
                'Rusak Ringan' => $room->assets->where('condition', 'Rusak Ringan')->count(),
                'Rusak Berat'  => $room->assets->where('condition', 'Rusak Berat')->count(),
            ];
        });

        // Aset terbaru diinput
        $recentAssets = Asset::with(['room', 'category'])
            ->latest()
            ->limit(5)
            ->get()
            ->map(fn($a) => [
                'id'        => $a->id,
                'item_code' => $a->item_code,
                'item_name' => $a->item_name,
                'room'      => $a->room->name,
                'condition' => $a->condition,
                'created_at'=> $a->created_at->format('d/m/Y'),
            ]);

        return response()->json([
            'summary' => [
                'total_assets'     => $totalAssets,
                'good_condition'   => $goodCondition,
                'minor_damage'     => $minorDamage,
                'major_damage'     => $majorDamage,
                'total_rooms'      => $totalRooms,
                'total_categories' => $totalCategories,
            ],
            'assets_by_room'    => $assetsByRoom,
            'condition_by_room' => $conditionByRoom,
            'recent_assets'     => $recentAssets,
        ]);
    }
}
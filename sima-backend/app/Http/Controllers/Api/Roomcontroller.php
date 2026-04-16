<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Room;
use Illuminate\Http\Request;

class RoomController extends Controller
{
    public function index()
    {
        $rooms = Room::withCount('assets')->orderBy('name')->get();
        return response()->json($rooms);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name'        => 'required|string|max:100',
            'code'        => 'required|string|max:20|unique:rooms,code',
            'description' => 'nullable|string',
        ]);

        $data['code'] = strtoupper($data['code']);
        $room = Room::create($data);

        return response()->json($room, 201);
    }

    public function show(Room $room)
    {
        return response()->json($room->load('assets.category'));
    }

    public function update(Request $request, Room $room)
    {
        $data = $request->validate([
            'name'        => 'required|string|max:100',
            'code'        => 'required|string|max:20|unique:rooms,code,' . $room->id,
            'description' => 'nullable|string',
        ]);

        $data['code'] = strtoupper($data['code']);
        $room->update($data);

        return response()->json($room);
    }

    public function destroy(Room $room)
    {
        // Hanya Super Admin yang bisa hapus (dicek di route middleware atau di sini)
        if ($room->assets()->count() > 0) {
            return response()->json([
                'message' => 'Ruangan tidak bisa dihapus karena masih memiliki aset.'
            ], 422);
        }

        $room->delete();
        return response()->json(['message' => 'Ruangan berhasil dihapus.']);
    }

    // ── PUBLIC: tampil aset per ruangan untuk scan QR ──────────
    public function publicView(string $code)
    {
        $room = Room::where('code', strtoupper($code))->firstOrFail();

        $assets = $room->assets()
            ->with('category')
            ->orderBy('item_name')
            ->get()
            ->map(fn($a) => [
                'id'            => $a->id,
                'item_code'     => $a->item_code,
                'item_name'     => $a->item_name,
                'brand'         => $a->brand,
                'category'      => $a->category->name,
                'purchase_year' => $a->purchase_year,
                'age'           => $a->age,
                'condition'     => $a->condition,
                'photo_url'     => $a->photo_url,
                'last_checked'  => $a->last_checked_at?->format('d/m/Y'),
            ]);

        return response()->json([
            'room'   => [
                'id'          => $room->id,
                'name'        => $room->name,
                'code'        => $room->code,
                'description' => $room->description,
            ],
            'assets' => $assets,
            'total'  => $assets->count(),
        ]);
    }
}
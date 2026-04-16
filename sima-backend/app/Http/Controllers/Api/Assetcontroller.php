<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Asset;
use App\Models\AssetLog;
use App\Models\Room;
use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class AssetController extends Controller
{
    public function index(Request $request)
    {
        $query = Asset::with(['room', 'category'])->latest();

        // Filter
        if ($request->filled('room_id')) {
            $query->where('room_id', $request->room_id);
        }
        if ($request->filled('category_id')) {
            $query->where('category_id', $request->category_id);
        }
        if ($request->filled('condition')) {
            $query->where('condition', $request->condition);
        }
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('item_name', 'like', "%{$search}%")
                  ->orWhere('item_code', 'like', "%{$search}%")
                  ->orWhere('brand', 'like', "%{$search}%");
            });
        }

        $assets = $query->paginate($request->get('per_page', 15));

        return response()->json($assets);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'room_id'       => 'required|exists:rooms,id',
            'category_id'   => 'required|exists:categories,id',
            'item_name'     => 'required|string|max:200',
            'brand'         => 'nullable|string|max:100',
            'purchase_year' => 'required|integer|min:1900|max:' . now()->year,
            'condition'     => 'required|in:Baik,Rusak Ringan,Rusak Berat',
            'photo'         => 'nullable|image|max:2048', // max 2MB, di-resize sisi server
        ]);

        $room     = Room::findOrFail($data['room_id']);
        $category = Category::findOrFail($data['category_id']);

        // Auto-generate kode unik
        $data['item_code'] = Asset::generateCode($room, $category, $data['purchase_year']);

        // Handle upload foto
        if ($request->hasFile('photo')) {
            $path = $request->file('photo')->store('assets', 'public');
            $data['photo_url'] = Storage::url($path);
        }

        unset($data['photo']);
        $asset = Asset::create($data);

        // Catat log
        AssetLog::create([
            'asset_id' => $asset->id,
            'action'   => 'Input',
            'to_room'  => $room->name,
            'user_id'  => $request->user()->id,
            'notes'    => 'Aset baru ditambahkan.',
        ]);

        $asset->load(['room', 'category']);
        return response()->json($asset, 201);
    }

    public function show(Asset $asset)
    {
        return response()->json($asset->load(['room', 'category', 'logs.user']));
    }

    public function update(Request $request, Asset $asset)
    {
        $data = $request->validate([
            'room_id'       => 'required|exists:rooms,id',
            'category_id'   => 'required|exists:categories,id',
            'item_name'     => 'required|string|max:200',
            'brand'         => 'nullable|string|max:100',
            'purchase_year' => 'required|integer|min:1900|max:' . now()->year,
            'condition'     => 'required|in:Baik,Rusak Ringan,Rusak Berat',
            'photo'         => 'nullable|image|max:2048',
        ]);

        $oldRoom = $asset->room->name;

        if ($request->hasFile('photo')) {
            // Hapus foto lama
            if ($asset->photo_url) {
                $oldPath = str_replace('/storage/', '', $asset->photo_url);
                Storage::disk('public')->delete($oldPath);
            }
            $path = $request->file('photo')->store('assets', 'public');
            $data['photo_url'] = Storage::url($path);
        }

        // Update last_checked_at saat diedit
        $data['last_checked_at'] = now();

        unset($data['photo']);
        $asset->update($data);

        // Log update
        $newRoom = Room::find($data['room_id'])->name;
        AssetLog::create([
            'asset_id'  => $asset->id,
            'action'    => $oldRoom !== $newRoom ? 'Move' : 'Update',
            'from_room' => $oldRoom,
            'to_room'   => $newRoom,
            'user_id'   => $request->user()->id,
            'notes'     => 'Data aset diperbarui.',
        ]);

        return response()->json($asset->fresh(['room', 'category']));
    }

    public function destroy(Request $request, Asset $asset)
    {
        // Hanya SUPER_ADMIN yang bisa hapus
        if (! $request->user()->isSuperAdmin()) {
            return response()->json(['message' => 'Akses ditolak. Hanya Super Admin yang dapat menghapus aset.'], 403);
        }

        // Hapus foto jika ada
        if ($asset->photo_url) {
            $path = str_replace('/storage/', '', $asset->photo_url);
            Storage::disk('public')->delete($path);
        }

        // Log sebelum hapus
        AssetLog::create([
            'asset_id'  => $asset->id,
            'action'    => 'Delete',
            'from_room' => $asset->room->name,
            'user_id'   => $request->user()->id,
            'notes'     => 'Aset dihapus oleh Super Admin.',
        ]);

        $asset->delete();

        return response()->json(['message' => 'Aset berhasil dihapus.']);
    }

    public function logs(Asset $asset)
    {
        $logs = $asset->logs()->with('user')->get()->map(fn($l) => [
            'action'    => $l->action,
            'from_room' => $l->from_room,
            'to_room'   => $l->to_room,
            'notes'     => $l->notes,
            'user'      => $l->user?->name ?? 'Sistem',
            'date'      => $l->created_at->format('d/m/Y H:i'),
        ]);

        return response()->json($logs);
    }
}
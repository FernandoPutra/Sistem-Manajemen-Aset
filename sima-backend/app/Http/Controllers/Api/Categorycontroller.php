<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    public function index()
    {
        return response()->json(Category::withCount('assets')->orderBy('name')->get());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:100',
            'code' => 'required|string|max:10|unique:categories,code',
        ]);

        $data['code'] = strtoupper($data['code']);
        $cat = Category::create($data);

        return response()->json($cat, 201);
    }

    public function show(Category $category)
    {
        return response()->json($category);
    }

    public function update(Request $request, Category $category)
    {
        $data = $request->validate([
            'name' => 'required|string|max:100',
            'code' => 'required|string|max:10|unique:categories,code,' . $category->id,
        ]);

        $data['code'] = strtoupper($data['code']);
        $category->update($data);

        return response()->json($category);
    }

    public function destroy(Category $category)
    {
        if ($category->assets()->count() > 0) {
            return response()->json([
                'message' => 'Kategori tidak bisa dihapus karena masih memiliki aset.'
            ], 422);
        }

        $category->delete();
        return response()->json(['message' => 'Kategori berhasil dihapus.']);
    }
}
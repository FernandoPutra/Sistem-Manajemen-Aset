<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\AssetController;
use App\Http\Controllers\Api\RoomController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\DashboardController;
use Illuminate\Support\Facades\Route;

// ── PUBLIC ─────────────────────────────────────────────────────
Route::post('/login', [AuthController::class, 'login']);

// Halaman publik scan QR (tanpa login)
Route::get('/rooms/{code}/public', [RoomController::class, 'publicView']);

// ── PROTECTED (butuh token Sanctum) ────────────────────────────
Route::middleware('auth:sanctum')->group(function () {

    // Auth
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    // Dashboard
    Route::get('/dashboard', [DashboardController::class, 'index']);

    // Master data
    Route::apiResource('rooms', RoomController::class);
    Route::apiResource('categories', CategoryController::class);

    // Aset
    Route::apiResource('assets', AssetController::class);
    Route::get('/assets/{asset}/logs', [AssetController::class, 'logs']);
});
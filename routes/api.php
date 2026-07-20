<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DokterController;
use App\Http\Controllers\Api\ObatController;
use App\Http\Controllers\Api\PasienController;
use App\Http\Controllers\Api\PembayaranController;
use App\Http\Controllers\Api\RekamMedisController;
use App\Http\Controllers\Api\ResepObatController;
use Illuminate\Support\Facades\Route;

Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/ganti-password', [AuthController::class, 'gantiPassword']);

    // Admin only — CRUD penuh dokter & pasien
    Route::middleware('role:admin')->group(function () {
        Route::apiResource('dokters', DokterController::class);
        Route::post('pasiens', [PasienController::class, 'store']);
        Route::put('pasiens/{pasien}', [PasienController::class, 'update']);
        Route::delete('pasiens/{pasien}', [PasienController::class, 'destroy']);
    });

    // Admin & Dokter — baca data pasien (dokter perlu untuk form rekam medis)
    Route::middleware('role:admin,dokter')->group(function () {
        Route::get('pasiens', [PasienController::class, 'index']);
        Route::get('pasiens/{pasien}', [PasienController::class, 'show']);
        Route::apiResource('obats', ObatController::class);
        Route::post('/resep-obat', [ResepObatController::class, 'store']);
        Route::delete('/resep-obat/{resepObat}', [ResepObatController::class, 'destroy']);
    });

    // Semua role bisa akses rekam medis (dibatasi di controller)
    Route::middleware('role:admin,dokter,pasien')->group(function () {
        Route::apiResource('rekam-medis', RekamMedisController::class)
            ->parameters(['rekam-medis' => 'rekamMedis']);
    });

    // Pembayaran — admin & pasien
    Route::middleware('role:admin,pasien')->group(function () {
        Route::apiResource('pembayarans', PembayaranController::class);
    });
});
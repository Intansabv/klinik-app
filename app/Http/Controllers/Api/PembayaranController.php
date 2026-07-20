<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\PembayaranResource;
use App\Models\Pembayaran;
use App\Models\RekamMedis;
use Illuminate\Http\Request;

class PembayaranController extends Controller
{
    public function index(Request $request)
{
    $query = Pembayaran::with('rekamMedis.pasien', 'rekamMedis.dokter');

    if ($request->user()->role === 'pasien') {
        $query->whereHas('rekamMedis', function ($q) use ($request) {
            $q->where('pasien_id', $request->user()->pasien->id);
        });
    }

    return PembayaranResource::collection($query->latest()->get());
}

    public function store(Request $request)
    {
        if ($request->user()->role !== 'admin') {
            return response()->json(['message' => 'Tidak diizinkan.'], 403);
        }

        $validated = $request->validate([
            'rekam_medis_id' => ['required', 'exists:rekam_medis,id', 'unique:pembayarans,rekam_medis_id'],
            'biaya_periksa' => ['required', 'numeric', 'min:0'],
        ]);

        $rekamMedis = RekamMedis::with('resepObat.obat')->findOrFail($validated['rekam_medis_id']);

        $biayaObat = $rekamMedis->resepObat->sum(function ($resep) {
            return $resep->jumlah * $resep->obat->harga;
        });

        $pembayaran = Pembayaran::create([
            'rekam_medis_id' => $rekamMedis->id,
            'biaya_periksa' => $validated['biaya_periksa'],
            'biaya_obat' => $biayaObat,
            'total' => $validated['biaya_periksa'] + $biayaObat,
            'status' => 'belum',
        ]);

        return new PembayaranResource($pembayaran);
    }

    public function show(Request $request, Pembayaran $pembayaran)
    {
        if ($request->user()->role === 'pasien') {
            $pasienId = $request->user()->pasien->id;
            if ($pembayaran->rekamMedis->pasien_id !== $pasienId) {
                return response()->json(['message' => 'Tidak diizinkan.'], 403);
            }
        }

        return new PembayaranResource($pembayaran->load('rekamMedis.pasien', 'rekamMedis.dokter'));
    }

    public function update(Request $request, Pembayaran $pembayaran)
    {
        if ($request->user()->role !== 'admin') {
            return response()->json(['message' => 'Tidak diizinkan.'], 403);
        }

        $validated = $request->validate([
            'status' => ['required', 'in:lunas,belum'],
        ]);

        $pembayaran->update([
            'status' => $validated['status'],
            'tanggal_bayar' => $validated['status'] === 'lunas' ? now()->format('Y-m-d') : null,
        ]);

        return new PembayaranResource($pembayaran);
    }

    public function destroy(Request $request, Pembayaran $pembayaran)
    {
        if ($request->user()->role !== 'admin') {
            return response()->json(['message' => 'Tidak diizinkan.'], 403);
        }

        $pembayaran->delete();

        return response()->json(['message' => 'Data pembayaran berhasil dihapus.']);
    }
}
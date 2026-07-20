<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\RekamMedisResource;
use App\Models\Obat;
use App\Models\RekamMedis;
use App\Models\ResepObat;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class RekamMedisController extends Controller
{
    public function index(Request $request)
    {
        $query = RekamMedis::with(['pasien', 'dokter', 'resepObat.obat', 'pembayaran']);

        // Pasien hanya boleh lihat rekam medis miliknya sendiri
        if ($request->user()->role === 'pasien') {
            $query->where('pasien_id', $request->user()->pasien->id);
        }

        // Dokter hanya boleh lihat rekam medis yang dia tulis
        if ($request->user()->role === 'dokter') {
            $query->where('dokter_id', $request->user()->dokter->id);
        }

        return RekamMedisResource::collection($query->latest()->get());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'pasien_id' => ['required', 'exists:pasiens,id'],
            'tanggal_periksa' => ['required', 'date'],
            'keluhan' => ['required', 'string'],
            'diagnosa' => ['nullable', 'string'],
            'catatan' => ['nullable', 'string'],
            'resep' => ['nullable', 'array'],
            'resep.*.obat_id' => ['required_with:resep', 'exists:obats,id'],
            'resep.*.jumlah' => ['required_with:resep', 'integer', 'min:1'],
            'resep.*.instruksi' => ['nullable', 'string'],
        ]);

        // Dokter yang sedang login otomatis jadi dokter_id
        $dokter = $request->user()->dokter;

        if (!$dokter) {
            return response()->json(['message' => 'Akun ini bukan akun dokter.'], 403);
        }

        $rekamMedis = DB::transaction(function () use ($validated, $dokter) {
            $rekamMedis = RekamMedis::create([
                'pasien_id' => $validated['pasien_id'],
                'dokter_id' => $dokter->id,
                'tanggal_periksa' => $validated['tanggal_periksa'],
                'keluhan' => $validated['keluhan'],
                'diagnosa' => $validated['diagnosa'] ?? null,
                'catatan' => $validated['catatan'] ?? null,
            ]);

            foreach ($validated['resep'] ?? [] as $item) {
                // Lock baris obat supaya aman dari race condition saat cek stok
                $obat = Obat::lockForUpdate()->findOrFail($item['obat_id']);

                if ($obat->stok < $item['jumlah']) {
                    throw ValidationException::withMessages([
                        'resep' => ["Stok {$obat->nama_obat} tidak mencukupi. Sisa stok: {$obat->stok}."],
                    ]);
                }

                ResepObat::create([
                    'rekam_medis_id' => $rekamMedis->id,
                    'obat_id' => $obat->id,
                    'jumlah' => $item['jumlah'],
                    'instruksi' => $item['instruksi'] ?? null,
                ]);

                $obat->decrement('stok', $item['jumlah']);
            }

            return $rekamMedis;
        });

        return new RekamMedisResource(
            $rekamMedis->load(['pasien', 'dokter', 'resepObat.obat', 'pembayaran'])
        );
    }

    public function show(Request $request, RekamMedis $rekamMedis)
    {
        // Pasien hanya boleh lihat miliknya sendiri
        if ($request->user()->role === 'pasien' && $rekamMedis->pasien_id !== $request->user()->pasien->id) {
            return response()->json(['message' => 'Tidak diizinkan.'], 403);
        }

        // Dokter hanya boleh lihat yang dia tulis
        if ($request->user()->role === 'dokter' && $rekamMedis->dokter_id !== $request->user()->dokter->id) {
            return response()->json(['message' => 'Tidak diizinkan.'], 403);
        }

        return new RekamMedisResource(
            $rekamMedis->load(['pasien', 'dokter', 'resepObat.obat', 'pembayaran'])
        );
    }

    public function update(Request $request, RekamMedis $rekamMedis)
    {
        $validated = $request->validate([
            'diagnosa' => ['nullable', 'string'],
            'catatan' => ['nullable', 'string'],
        ]);

        $rekamMedis->update($validated);

        return new RekamMedisResource(
            $rekamMedis->load(['pasien', 'dokter', 'resepObat.obat', 'pembayaran'])
        );
    }

    public function destroy(RekamMedis $rekamMedis)
    {
        $rekamMedis->delete();

        return response()->json(['message' => 'Rekam medis berhasil dihapus.']);
    }
}
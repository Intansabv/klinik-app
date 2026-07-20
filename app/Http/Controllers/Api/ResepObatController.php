<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ResepObatResource;
use App\Models\Obat;
use App\Models\RekamMedis;
use App\Models\ResepObat;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ResepObatController extends Controller
{
    // Tambah 1 item resep ke rekam medis yang sudah ada
    public function store(Request $request)
    {
        $validated = $request->validate([
            'rekam_medis_id' => ['required', 'exists:rekam_medis,id'],
            'obat_id' => ['required', 'exists:obats,id'],
            'jumlah' => ['required', 'integer', 'min:1'],
            'instruksi' => ['nullable', 'string'],
        ]);

        $resep = DB::transaction(function () use ($validated) {
            $obat = Obat::lockForUpdate()->findOrFail($validated['obat_id']);

            if ($obat->stok < $validated['jumlah']) {
                throw ValidationException::withMessages([
                    'jumlah' => ["Stok {$obat->nama_obat} tidak mencukupi. Sisa stok: {$obat->stok}."],
                ]);
            }

            $resep = ResepObat::create($validated);
            $obat->decrement('stok', $validated['jumlah']);

            return $resep;
        });

        return new ResepObatResource($resep->load('obat'));
    }

    public function destroy(ResepObat $resepObat)
    {
        DB::transaction(function () use ($resepObat) {
            // Kembalikan stok saat resep dihapus
            $resepObat->obat()->increment('stok', $resepObat->jumlah);
            $resepObat->delete();
        });

        return response()->json(['message' => 'Item resep berhasil dihapus.']);
    }
}
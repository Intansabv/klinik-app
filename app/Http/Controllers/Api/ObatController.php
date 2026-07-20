<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ObatResource;
use App\Models\Obat;
use Illuminate\Http\Request;

class ObatController extends Controller
{
    public function index()
    {
        $obats = Obat::latest()->get();

        return ObatResource::collection($obats);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nama_obat' => ['required', 'string', 'max:255'],
            'satuan' => ['required', 'string', 'max:50'],
            'stok' => ['required', 'integer', 'min:0'],
            'harga' => ['required', 'numeric', 'min:0'],
        ]);

        $obat = Obat::create($validated);

        return new ObatResource($obat);
    }

    public function show(Obat $obat)
    {
        return new ObatResource($obat);
    }

    public function update(Request $request, Obat $obat)
    {
        $validated = $request->validate([
            'nama_obat' => ['sometimes', 'required', 'string', 'max:255'],
            'satuan' => ['sometimes', 'required', 'string', 'max:50'],
            'stok' => ['sometimes', 'required', 'integer', 'min:0'],
            'harga' => ['sometimes', 'required', 'numeric', 'min:0'],
        ]);

        $obat->update($validated);

        return new ObatResource($obat);
    }

    public function destroy(Obat $obat)
    {
        $obat->delete();

        return response()->json(['message' => 'Data obat berhasil dihapus.']);
    }
}
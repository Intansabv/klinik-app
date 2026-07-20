<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\DokterResource;
use App\Models\Dokter;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class DokterController extends Controller
{
    public function index()
    {
        $dokters = Dokter::with('user')->latest()->get();

        return DokterResource::collection($dokters);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'unique:users,email'],
            'password' => ['required', 'string', 'min:6'],
            'nama' => ['required', 'string', 'max:255'],
            'spesialisasi' => ['required', 'string', 'max:255'],
            'no_str' => ['required', 'string', 'unique:dokters,no_str'],
            'no_telp' => ['nullable', 'string'],
        ]);

        $dokter = DB::transaction(function () use ($validated) {
            $user = User::create([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'password' => Hash::make($validated['password']),
                'role' => 'dokter',
            ]);

            return Dokter::create([
                'user_id' => $user->id,
                'nama' => $validated['nama'],
                'spesialisasi' => $validated['spesialisasi'],
                'no_str' => $validated['no_str'],
                'no_telp' => $validated['no_telp'] ?? null,
            ]);
        });

        return new DokterResource($dokter->load('user'));
    }

    public function show(Dokter $dokter)
    {
        return new DokterResource($dokter->load('user'));
    }

    public function update(Request $request, Dokter $dokter)
    {
        $validated = $request->validate([
            'nama' => ['sometimes', 'required', 'string', 'max:255'],
            'spesialisasi' => ['sometimes', 'required', 'string', 'max:255'],
            'no_str' => ['sometimes', 'required', 'string', 'unique:dokters,no_str,' . $dokter->id],
            'no_telp' => ['nullable', 'string'],
        ]);

        $dokter->update($validated);

        return new DokterResource($dokter->load('user'));
    }

    public function destroy(Dokter $dokter)
    {
        DB::transaction(function () use ($dokter) {
            $user = $dokter->user;
            $dokter->delete();
            $user?->delete();
        });

        return response()->json(['message' => 'Data dokter berhasil dihapus.']);
    }
}
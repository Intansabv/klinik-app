<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\PasienResource;
use App\Models\Pasien;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class PasienController extends Controller
{
    public function index()
    {
        $pasiens = Pasien::with('user')->latest()->get();

        return PasienResource::collection($pasiens);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'unique:users,email'],
            'password' => ['required', 'string', 'min:6'],
            'nama' => ['required', 'string', 'max:255'],
            'nik' => ['required', 'string', 'unique:pasiens,nik'],
            'tgl_lahir' => ['required', 'date'],
            'alamat' => ['nullable', 'string'],
            'no_telp' => ['nullable', 'string'],
        ]);

        $pasien = DB::transaction(function () use ($validated) {
            $user = User::create([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'password' => Hash::make($validated['password']),
                'role' => 'pasien',
            ]);

            return Pasien::create([
                'user_id' => $user->id,
                'nama' => $validated['nama'],
                'nik' => $validated['nik'],
                'tgl_lahir' => $validated['tgl_lahir'],
                'alamat' => $validated['alamat'] ?? null,
                'no_telp' => $validated['no_telp'] ?? null,
            ]);
        });

        return new PasienResource($pasien->load('user'));
    }

    public function show(Pasien $pasien)
    {
        return new PasienResource($pasien->load('user'));
    }

    public function update(Request $request, Pasien $pasien)
    {
        $validated = $request->validate([
            'nama' => ['sometimes', 'required', 'string', 'max:255'],
            'nik' => ['sometimes', 'required', 'string', 'unique:pasiens,nik,' . $pasien->id],
            'tgl_lahir' => ['sometimes', 'required', 'date'],
            'alamat' => ['nullable', 'string'],
            'no_telp' => ['nullable', 'string'],
        ]);

        $pasien->update($validated);

        return new PasienResource($pasien->load('user'));
    }

    public function destroy(Pasien $pasien)
    {
        DB::transaction(function () use ($pasien) {
            $user = $pasien->user;
            $pasien->delete();
            $user?->delete();
        });

        return response()->json(['message' => 'Data pasien berhasil dihapus.']);
    }
}
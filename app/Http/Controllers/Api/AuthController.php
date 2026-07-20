<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required'],
        ]);

        $user = User::where('email', $request->email)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['Email atau password salah.'],
            ]);
        }

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'user' => $user->load(['dokter', 'pasien']),
            'token' => $token,
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Berhasil logout.']);
    }

    public function me(Request $request)
    {
        return response()->json(
            $request->user()->load(['dokter', 'pasien'])
        );
    }
    public function gantiPassword(Request $request)
{
    $request->validate([
        'password_lama' => ['required'],
        'password_baru' => ['required', 'string', 'min:6', 'confirmed'],
    ]);

    if (!Hash::check($request->password_lama, $request->user()->password)) {
        throw ValidationException::withMessages([
            'password_lama' => ['Password lama tidak sesuai.'],
        ]);
    }

    $request->user()->update([
        'password' => Hash::make($request->password_baru),
    ]);

    // Hapus semua token lama supaya user login ulang dengan password baru
    $request->user()->tokens()->delete();

    return response()->json([
        'message' => 'Password berhasil diubah. Silakan login kembali.',
    ]);
}
}
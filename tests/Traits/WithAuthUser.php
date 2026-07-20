<?php

namespace Tests\Traits;

use App\Models\Dokter;
use App\Models\Pasien;
use App\Models\User;
use Laravel\Sanctum\Sanctum;

trait WithAuthUser
{
    protected function loginAs(string $role): User
    {
        $user = User::factory()->create(['role' => $role]);

        if ($role === 'dokter') {
            Dokter::factory()->create(['user_id' => $user->id]);
        }

        if ($role === 'pasien') {
            Pasien::factory()->create(['user_id' => $user->id]);
        }

        Sanctum::actingAs($user);

        return $user;
    }
}
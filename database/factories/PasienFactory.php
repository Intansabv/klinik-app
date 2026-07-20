<?php

namespace Database\Factories;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class PasienFactory extends Factory
{
    public function definition(): array
    {
        return [
            'user_id' => User::factory()->pasien(),
            'nama' => fake()->name(),
            'nik' => fake()->unique()->numerify('################'),
            'tgl_lahir' => fake()->dateTimeBetween('-70 years', '-5 years')->format('Y-m-d'),
            'alamat' => fake()->address(),
            'no_telp' => fake()->phoneNumber(),
        ];
    }
}
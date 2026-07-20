<?php

namespace Database\Factories;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class DokterFactory extends Factory
{
    public function definition(): array
    {
        $spesialisasi = ['Umum', 'Anak', 'Penyakit Dalam', 'Gigi', 'THT', 'Kulit & Kelamin'];

        return [
            'user_id' => User::factory()->dokter(),
            'nama' => 'dr. ' . fake()->name(),
            'spesialisasi' => fake()->randomElement($spesialisasi),
            'no_str' => fake()->unique()->numerify('STR-########'),
            'no_telp' => fake()->phoneNumber(),
        ];
    }
}
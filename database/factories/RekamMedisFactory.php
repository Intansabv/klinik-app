<?php

namespace Database\Factories;

use App\Models\Dokter;
use App\Models\Pasien;
use Illuminate\Database\Eloquent\Factories\Factory;

class RekamMedisFactory extends Factory
{
    public function definition(): array
    {
        $keluhanList = [
            'Demam dan sakit kepala sejak 2 hari',
            'Batuk pilek dan tenggorokan gatal',
            'Nyeri perut bagian bawah',
            'Sesak napas ringan',
            'Gatal-gatal pada kulit',
            'Pusing dan mual',
        ];

        $diagnosaList = [
            'ISPA (Infeksi Saluran Pernapasan Atas)',
            'Gastritis',
            'Dermatitis kontak',
            'Tension headache',
            'Common cold',
        ];

        return [
            'pasien_id' => Pasien::factory(),
            'dokter_id' => Dokter::factory(),
            'tanggal_periksa' => fake()->dateTimeBetween('-3 months', 'now')->format('Y-m-d'),
            'keluhan' => fake()->randomElement($keluhanList),
            'diagnosa' => fake()->randomElement($diagnosaList),
            'catatan' => fake()->optional()->sentence(),
        ];
    }
}
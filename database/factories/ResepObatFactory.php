<?php

namespace Database\Factories;

use App\Models\Obat;
use App\Models\RekamMedis;
use Illuminate\Database\Eloquent\Factories\Factory;

class ResepObatFactory extends Factory
{
    public function definition(): array
    {
        $instruksiList = [
            '3x sehari setelah makan',
            '2x sehari sebelum makan',
            '1x sehari malam hari',
            'Bila perlu saat nyeri',
        ];

        return [
            'rekam_medis_id' => RekamMedis::factory(),
            'obat_id' => Obat::factory(),
            'jumlah' => fake()->numberBetween(1, 30),
            'instruksi' => fake()->randomElement($instruksiList),
        ];
    }
}
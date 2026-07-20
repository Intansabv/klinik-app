<?php

namespace Database\Factories;

use App\Models\RekamMedis;
use Illuminate\Database\Eloquent\Factories\Factory;

class PembayaranFactory extends Factory
{
    public function definition(): array
    {
        $biayaPeriksa = fake()->randomElement([25000, 50000, 75000, 100000]);
        $biayaObat = fake()->randomElement([10000, 20000, 35000, 50000]);
        $status = fake()->randomElement(['lunas', 'belum']);

        return [
            'rekam_medis_id' => RekamMedis::factory(),
            'biaya_periksa' => $biayaPeriksa,
            'biaya_obat' => $biayaObat,
            'total' => $biayaPeriksa + $biayaObat,
            'status' => $status,
            'tanggal_bayar' => $status === 'lunas' ? fake()->dateTimeBetween('-3 months', 'now')->format('Y-m-d') : null,
        ];
    }
}
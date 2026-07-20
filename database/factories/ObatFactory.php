<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

class ObatFactory extends Factory
{
    public function definition(): array
    {
        $obatList = [
            ['nama' => 'Paracetamol 500mg', 'satuan' => 'tablet'],
            ['nama' => 'Amoxicillin 500mg', 'satuan' => 'kapsul'],
            ['nama' => 'Ibuprofen 400mg', 'satuan' => 'tablet'],
            ['nama' => 'Cetirizine 10mg', 'satuan' => 'tablet'],
            ['nama' => 'Omeprazole 20mg', 'satuan' => 'kapsul'],
            ['nama' => 'Vitamin C 500mg', 'satuan' => 'tablet'],
            ['nama' => 'Antasida Sirup', 'satuan' => 'botol'],
            ['nama' => 'Obat Batuk Hitam', 'satuan' => 'botol'],
            ['nama' => 'Dextromethorphan', 'satuan' => 'tablet'],
            ['nama' => 'Salbutamol Inhaler', 'satuan' => 'unit'],
        ];

        $obat = fake()->randomElement($obatList);

        return [
            'nama_obat' => $obat['nama'],
            'satuan' => $obat['satuan'],
            'stok' => fake()->numberBetween(20, 200),
            'harga' => fake()->randomElement([2000, 5000, 8000, 12000, 15000, 25000, 35000]),
        ];
    }
}
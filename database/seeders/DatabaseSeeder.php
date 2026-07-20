<?php

namespace Database\Seeders;

use App\Models\Dokter;
use App\Models\Obat;
use App\Models\Pasien;
use App\Models\Pembayaran;
use App\Models\RekamMedis;
use App\Models\ResepObat;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Admin
        User::factory()->admin()->create([
            'name' => 'Admin Klinik',
            'email' => 'admin@klinik.test',
        ]);

        // 2. Dokter (5 dokter, masing-masing punya 1 user)
        $dokters = Dokter::factory()->count(5)->create();

        // 3. Pasien (15 pasien, masing-masing punya 1 user)
        $pasiens = Pasien::factory()->count(15)->create();

        // 4. Obat (10 jenis obat)
        $obats = Obat::factory()->count(10)->create();

        // 5. Rekam Medis (20 kunjungan, pasien & dokter diambil dari yang sudah ada)
        $rekamMedisList = collect(range(1, 20))->map(function () use ($dokters, $pasiens) {
            return RekamMedis::factory()->create([
                'pasien_id' => $pasiens->random()->id,
                'dokter_id' => $dokters->random()->id,
            ]);
        });

        // 6. Resep Obat (tiap rekam medis dapat 1-3 item resep)
        $rekamMedisList->each(function (RekamMedis $rekamMedis) use ($obats) {
            $jumlahItem = rand(1, 3);
            $obatTerpilih = $obats->random($jumlahItem);

            // pastikan $obatTerpilih selalu Collection meski jumlahItem 1
            collect($obatTerpilih)->each(function ($obat) use ($rekamMedis) {
                ResepObat::factory()->create([
                    'rekam_medis_id' => $rekamMedis->id,
                    'obat_id' => $obat->id,
                ]);
            });
        });

        // 7. Pembayaran (setiap rekam medis punya 1 pembayaran, hitung dari resep)
        $rekamMedisList->each(function (RekamMedis $rekamMedis) {
            $biayaObat = $rekamMedis->resepObat->sum(function ($resep) {
                return $resep->jumlah * $resep->obat->harga;
            });

            $biayaPeriksa = collect([25000, 50000, 75000, 100000])->random();
            $status = collect(['lunas', 'belum'])->random();

            Pembayaran::factory()->create([
                'rekam_medis_id' => $rekamMedis->id,
                'biaya_periksa' => $biayaPeriksa,
                'biaya_obat' => $biayaObat,
                'total' => $biayaPeriksa + $biayaObat,
                'status' => $status,
                'tanggal_bayar' => $status === 'lunas' ? now()->format('Y-m-d') : null,
            ]);
        });
    }
}
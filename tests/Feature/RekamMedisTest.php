<?php

namespace Tests\Feature;

use App\Models\Dokter;
use App\Models\Obat;
use App\Models\Pasien;
use App\Models\RekamMedis;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
use Tests\Traits\WithAuthUser;

class RekamMedisTest extends TestCase
{
    use RefreshDatabase, WithAuthUser;

    public function test_dokter_dapat_membuat_rekam_medis_tanpa_resep(): void
    {
        $this->loginAs('dokter');
        $pasien = Pasien::factory()->create();

        $response = $this->postJson('/api/rekam-medis', [
            'pasien_id' => $pasien->id,
            'tanggal_periksa' => '2026-07-01',
            'keluhan' => 'Demam tinggi',
            'diagnosa' => 'Flu',
        ]);

        $response->assertStatus(201)
                 ->assertJsonPath('data.keluhan', 'Demam tinggi')
                 ->assertJsonPath('data.nama_pasien', $pasien->nama);

        $this->assertDatabaseHas('rekam_medis', [
            'pasien_id' => $pasien->id,
            'keluhan' => 'Demam tinggi',
        ]);
    }

    public function test_stok_obat_berkurang_saat_dokter_buat_resep(): void
    {
        $this->loginAs('dokter');
        $pasien = Pasien::factory()->create();
        $obat = Obat::factory()->create(['stok' => 50, 'harga' => 5000]);

        $response = $this->postJson('/api/rekam-medis', [
            'pasien_id' => $pasien->id,
            'tanggal_periksa' => '2026-07-01',
            'keluhan' => 'Batuk pilek',
            'resep' => [
                [
                    'obat_id' => $obat->id,
                    'jumlah' => 10,
                    'instruksi' => '3x sehari setelah makan',
                ],
            ],
        ]);

        $response->assertStatus(201);

        $this->assertDatabaseHas('obats', ['id' => $obat->id, 'stok' => 40]);
        $this->assertDatabaseHas('resep_obats', ['obat_id' => $obat->id, 'jumlah' => 10]);
    }

    public function test_gagal_jika_stok_obat_tidak_cukup(): void
    {
        $this->loginAs('dokter');
        $pasien = Pasien::factory()->create();
        $obat = Obat::factory()->create(['stok' => 3]);

        $response = $this->postJson('/api/rekam-medis', [
            'pasien_id' => $pasien->id,
            'tanggal_periksa' => '2026-07-01',
            'keluhan' => 'Sakit kepala',
            'resep' => [
                ['obat_id' => $obat->id, 'jumlah' => 10, 'instruksi' => '2x sehari'],
            ],
        ]);

        $response->assertStatus(422)->assertJsonValidationErrors(['resep']);
        $this->assertDatabaseHas('obats', ['id' => $obat->id, 'stok' => 3]);
    }

    public function test_pasien_hanya_bisa_lihat_rekam_medis_miliknya(): void
    {
        $userPasien = $this->loginAs('pasien');
        $pasienSaya = $userPasien->pasien;
        $dokter = Dokter::factory()->create();

        RekamMedis::factory()->create([
            'pasien_id' => $pasienSaya->id,
            'dokter_id' => $dokter->id,
        ]);

        $pasienLain = Pasien::factory()->create();
        RekamMedis::factory()->create([
            'pasien_id' => $pasienLain->id,
            'dokter_id' => $dokter->id,
        ]);

        $response = $this->getJson('/api/rekam-medis');

        $response->assertStatus(200);
        $this->assertCount(1, $response->json('data'));
    }

    public function test_pasien_tidak_bisa_membuat_rekam_medis(): void
    {
        $this->loginAs('pasien');
        $pasien = Pasien::factory()->create();

        $response = $this->postJson('/api/rekam-medis', [
            'pasien_id' => $pasien->id,
            'tanggal_periksa' => '2026-07-01',
            'keluhan' => 'Coba-coba',
        ]);

        $response->assertStatus(403);
    }

    public function test_guest_tidak_bisa_akses_rekam_medis(): void
    {
        $response = $this->getJson('/api/rekam-medis');
        $response->assertStatus(401);
    }
}
<?php

namespace Tests\Feature;

use App\Models\Dokter;
use App\Models\Obat;
use App\Models\Pasien;
use App\Models\Pembayaran;
use App\Models\RekamMedis;
use App\Models\ResepObat;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
use Tests\Traits\WithAuthUser;

class PembayaranTest extends TestCase
{
    use RefreshDatabase, WithAuthUser;

    private function buatRekamMedisLengkap(): RekamMedis
    {
        $dokter = Dokter::factory()->create();
        $pasien = Pasien::factory()->create();
        $obat = Obat::factory()->create(['harga' => 10000]);

        $rekamMedis = RekamMedis::factory()->create([
            'pasien_id' => $pasien->id,
            'dokter_id' => $dokter->id,
        ]);

        ResepObat::factory()->create([
            'rekam_medis_id' => $rekamMedis->id,
            'obat_id' => $obat->id,
            'jumlah' => 5,
        ]);

        return $rekamMedis;
    }

    public function test_admin_buat_pembayaran_biaya_obat_otomatis_dari_resep(): void
    {
        $this->loginAs('admin');
        $rekamMedis = $this->buatRekamMedisLengkap();

        $response = $this->postJson('/api/pembayarans', [
            'rekam_medis_id' => $rekamMedis->id,
            'biaya_periksa' => 75000,
        ]);

        $response->assertStatus(201)
         ->assertJsonPath('data.biaya_periksa', 75000)
         ->assertJsonPath('data.biaya_obat', 50000)
         ->assertJsonPath('data.total', 125000)
         ->assertJsonPath('data.status', 'belum');

        $this->assertDatabaseHas('pembayarans', [
            'rekam_medis_id' => $rekamMedis->id,
            'total' => 125000,
            'status' => 'belum',
        ]);
    }

    public function test_admin_bisa_tandai_lunas(): void
    {
        $this->loginAs('admin');
        $rekamMedis = $this->buatRekamMedisLengkap();

        $pembayaran = Pembayaran::factory()->create([
            'rekam_medis_id' => $rekamMedis->id,
            'status' => 'belum',
            'tanggal_bayar' => null,
        ]);

        $response = $this->putJson("/api/pembayarans/{$pembayaran->id}", [
            'status' => 'lunas',
        ]);

        $response->assertStatus(200)->assertJsonPath('data.status', 'lunas');
        $this->assertNotNull(Pembayaran::find($pembayaran->id)->tanggal_bayar);
    }

    public function test_tidak_bisa_bayar_rekam_medis_yang_sama_dua_kali(): void
    {
        $this->loginAs('admin');
        $rekamMedis = $this->buatRekamMedisLengkap();

        Pembayaran::factory()->create(['rekam_medis_id' => $rekamMedis->id]);

        $response = $this->postJson('/api/pembayarans', [
            'rekam_medis_id' => $rekamMedis->id,
            'biaya_periksa' => 50000,
        ]);

        $response->assertStatus(422)->assertJsonValidationErrors(['rekam_medis_id']);
    }

    public function test_dokter_tidak_bisa_akses_pembayaran(): void
    {
        $this->loginAs('dokter');
        $response = $this->getJson('/api/pembayarans');
        $response->assertStatus(403);
    }

    public function test_pasien_bisa_lihat_pembayaran_miliknya(): void
    {
        $userPasien = $this->loginAs('pasien');
        $pasienSaya = $userPasien->pasien;
        $dokter = Dokter::factory()->create();

        $rekamMedis = RekamMedis::factory()->create([
            'pasien_id' => $pasienSaya->id,
            'dokter_id' => $dokter->id,
        ]);

        Pembayaran::factory()->create(['rekam_medis_id' => $rekamMedis->id]);

        $response = $this->getJson('/api/pembayarans');

        $response->assertStatus(200);
        $this->assertCount(1, $response->json('data'));
    }
}
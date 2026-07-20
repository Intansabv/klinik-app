<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PembayaranResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'rekam_medis_id' => $this->rekam_medis_id,
            'rekam_medis' => $this->whenLoaded('rekamMedis', fn () => [
                'id' => $this->rekamMedis->id,
                'tanggal_periksa' => $this->rekamMedis->tanggal_periksa?->format('Y-m-d'),
                'pasien' => [
                    'nama' => $this->rekamMedis->pasien?->nama,
                ],
                'dokter' => [
                    'nama' => $this->rekamMedis->dokter?->nama,
                ],
            ]),
            'biaya_periksa' => (float) $this->biaya_periksa,
            'biaya_obat' => (float) $this->biaya_obat,
            'total' => (float) $this->total,
            'status' => $this->status,
            'tanggal_bayar' => $this->tanggal_bayar?->format('Y-m-d'),
        ];
    }
}
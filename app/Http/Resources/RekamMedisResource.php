<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class RekamMedisResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'pasien_id' => $this->pasien_id,
            'nama_pasien' => $this->whenLoaded('pasien', fn () => $this->pasien->nama),
            'dokter_id' => $this->dokter_id,
            'nama_dokter' => $this->whenLoaded('dokter', fn () => $this->dokter->nama),
            'tanggal_periksa' => $this->tanggal_periksa?->format('Y-m-d'),
            'keluhan' => $this->keluhan,
            'diagnosa' => $this->diagnosa,
            'catatan' => $this->catatan,
            'resep_obat' => ResepObatResource::collection($this->whenLoaded('resepObat')),
            'pembayaran' => new PembayaranResource($this->whenLoaded('pembayaran')),
            'created_at' => $this->created_at,
        ];
    }
}
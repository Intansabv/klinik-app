<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ResepObatResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'obat_id' => $this->obat_id,
            'nama_obat' => $this->whenLoaded('obat', fn () => $this->obat->nama_obat),
            'satuan' => $this->whenLoaded('obat', fn () => $this->obat->satuan),
            'harga_satuan' => $this->whenLoaded('obat', fn () => (float) $this->obat->harga),
            'jumlah' => $this->jumlah,
            'subtotal' => $this->whenLoaded('obat', fn () => $this->jumlah * (float) $this->obat->harga),
            'instruksi' => $this->instruksi,
        ];
    }
}
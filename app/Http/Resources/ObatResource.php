<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ObatResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'nama_obat' => $this->nama_obat,
            'satuan' => $this->satuan,
            'stok' => $this->stok,
            'harga' => (float) $this->harga,
            'created_at' => $this->created_at,
        ];
    }
}
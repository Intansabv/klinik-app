<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DokterResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'user_id' => $this->user_id,
            'email' => $this->whenLoaded('user', fn () => $this->user->email),
            'nama' => $this->nama,
            'spesialisasi' => $this->spesialisasi,
            'no_str' => $this->no_str,
            'no_telp' => $this->no_telp,
            'created_at' => $this->created_at,
        ];
    }
}
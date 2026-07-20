<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PasienResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'user_id' => $this->user_id,
            'email' => $this->whenLoaded('user', fn () => $this->user->email),
            'nama' => $this->nama,
            'nik' => $this->nik,
            'tgl_lahir' => $this->tgl_lahir?->format('Y-m-d'),
            'alamat' => $this->alamat,
            'no_telp' => $this->no_telp,
            'created_at' => $this->created_at,
        ];
    }
}
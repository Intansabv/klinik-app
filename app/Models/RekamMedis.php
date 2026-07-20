<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class RekamMedis extends Model
{
    use HasFactory;

    protected $table = 'rekam_medis';

    protected $fillable = [
        'pasien_id',
        'dokter_id',
        'tanggal_periksa',
        'keluhan',
        'diagnosa',
        'catatan',
    ];

    protected function casts(): array
    {
        return [
            'tanggal_periksa' => 'date',
        ];
    }

    public function pasien()
    {
        return $this->belongsTo(Pasien::class);
    }

    public function dokter()
    {
        return $this->belongsTo(Dokter::class);
    }

    public function resepObat()
    {
        return $this->hasMany(ResepObat::class);
    }

    public function pembayaran()
    {
        return $this->hasOne(Pembayaran::class);
    }
}
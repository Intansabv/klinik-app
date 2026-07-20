<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Pembayaran extends Model
{
    use HasFactory;

    protected $fillable = [
        'rekam_medis_id',
        'biaya_periksa',
        'biaya_obat',
        'total',
        'status',
        'tanggal_bayar',
    ];

    protected function casts(): array
    {
        return [
            'biaya_periksa' => 'decimal:2',
            'biaya_obat' => 'decimal:2',
            'total' => 'decimal:2',
            'tanggal_bayar' => 'date',
        ];
    }

    public function rekamMedis()
    {
        return $this->belongsTo(RekamMedis::class);
    }
}
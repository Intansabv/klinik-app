<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
   public function up(): void
{
    Schema::create('pembayarans', function (Blueprint $table) {
        $table->id();
        $table->foreignId('rekam_medis_id')->unique()->constrained('rekam_medis')->onDelete('cascade');
        $table->decimal('biaya_periksa', 10, 2)->default(0);
        $table->decimal('biaya_obat', 10, 2)->default(0);
        $table->decimal('total', 10, 2)->default(0);
        $table->enum('status', ['lunas', 'belum'])->default('belum');
        $table->date('tanggal_bayar')->nullable();
        $table->timestamps();
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('pembayarans');
    }
};

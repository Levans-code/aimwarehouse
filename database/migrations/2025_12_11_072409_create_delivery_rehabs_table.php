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
        Schema::create('delivery_rehabs', function (Blueprint $table) {
            $table->id();
            $table->integer('no')->nullable()->comment('Sequential number');
            $table->string('rehab_pullout')->nullable();
            $table->date('date')->nullable();
            $table->string('requested_by')->nullable();
            $table->text('reason_purpose')->nullable();
            $table->text('items')->nullable();
            $table->string('status')->default('pending');
            $table->date('expected_return_date')->nullable();
            $table->date('actual_return_date')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('delivery_rehabs');
    }
};

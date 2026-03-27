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
        Schema::create('delivery_open_drs', function (Blueprint $table) {
            $table->id();
            $table->integer('no')->nullable()->comment('Sequential number');
            $table->date('date')->nullable();
            $table->string('customer')->nullable();
            $table->text('purpose')->nullable();
            $table->string('requested_by')->nullable();
            $table->string('dr_number')->nullable();
            $table->text('items')->nullable();
            $table->string('status')->default('open');
            $table->date('expected_close_date')->nullable();
            $table->date('actual_close_date')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('delivery_open_drs');
    }
};

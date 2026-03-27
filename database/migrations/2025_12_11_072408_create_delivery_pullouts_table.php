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
        Schema::create('delivery_pullouts', function (Blueprint $table) {
            $table->id();
            $table->integer('no')->nullable()->comment('Sequential number');
            $table->string('odoo_reference')->nullable();
            $table->string('so_number')->nullable();
            $table->date('request_date')->nullable();
            $table->string('requested_by')->nullable();
            $table->text('reason')->nullable();
            $table->text('items')->nullable();
            $table->string('status')->default('pending');
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('delivery_pullouts');
    }
};

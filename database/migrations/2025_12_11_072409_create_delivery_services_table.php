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
        Schema::create('delivery_services', function (Blueprint $table) {
            $table->id();
            $table->integer('no')->nullable()->comment('Sequential number');
            $table->text('service_description')->nullable();
            $table->string('customer_name')->nullable();
            $table->string('customer_po_number')->nullable();
            $table->date('customer_po_date')->nullable();
            $table->string('dr_number')->nullable();
            $table->string('si_number')->nullable();
            $table->date('invoice_date')->nullable();
            $table->decimal('vat_amount', 12, 2)->nullable()->comment('12% VAT');
            $table->decimal('vat_ex', 12, 2)->nullable()->comment('VAT Exclusive');
            $table->decimal('amount_with_vat', 12, 2)->nullable();
            $table->date('delivery_date')->nullable();
            $table->string('driver')->nullable();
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
        Schema::dropIfExists('delivery_services');
    }
};

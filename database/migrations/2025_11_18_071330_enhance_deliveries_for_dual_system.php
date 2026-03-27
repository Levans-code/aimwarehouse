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
        Schema::table('deliveries', function (Blueprint $table) {
            // Add delivery type: incoming (from supplier) or outgoing (to client)
            $table->enum('delivery_type', ['incoming', 'outgoing'])->default('outgoing')->after('order_number');
            
            // Link to purchase orders
            $table->foreignId('client_purchase_order_id')->nullable()->constrained('client_purchase_orders')->onDelete('set null')->after('delivery_type');
            $table->foreignId('supplier_purchase_order_id')->nullable()->constrained('supplier_purchase_orders')->onDelete('set null')->after('client_purchase_order_id');
            
            // Supplier/Client info (party_name replaces customer_name for incoming)
            $table->string('party_name')->nullable()->after('supplier_purchase_order_id'); // Supplier or Client name
            $table->string('driver_name')->nullable()->after('customer_address');
            $table->string('vehicle_number')->nullable()->after('driver_name');
            $table->text('notes')->nullable()->after('items');
            $table->dateTime('actual_delivery_date')->nullable()->after('delivery_date');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('deliveries', function (Blueprint $table) {
            $table->dropForeign(['client_purchase_order_id']);
            $table->dropForeign(['supplier_purchase_order_id']);
            $table->dropColumn([
                'delivery_type',
                'client_purchase_order_id',
                'supplier_purchase_order_id',
                'party_name',
                'driver_name',
                'vehicle_number',
                'notes',
                'actual_delivery_date',
            ]);
        });
    }
};

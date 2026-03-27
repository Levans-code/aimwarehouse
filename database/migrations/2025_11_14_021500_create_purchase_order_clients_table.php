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
        Schema::create('purchase_order_clients', function (Blueprint $table) {
            $table->id();
            $table->foreignId('purchase_order_id')->constrained()->cascadeOnDelete();
            $table->string('client_name');
            $table->string('client_po_number')->nullable(); // Client's own PO number
            $table->timestamps();
        });

        Schema::create('purchase_order_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('purchase_order_client_id')->constrained()->cascadeOnDelete();
            $table->foreignId('inventory_id')->constrained();
            $table->integer('quantity');
            $table->integer('quantity_on_hand'); // Current stock when PO created
            $table->integer('quantity_to_receive'); // Expected to receive
            $table->decimal('unit_price', 10, 2);
            $table->decimal('total', 12, 2); // quantity * unit_price
            $table->timestamps();
        });

        // Remove old items column from purchase_orders
        Schema::table('purchase_orders', function (Blueprint $table) {
            $table->dropColumn(['items', 'total_amount', 'supplier_name', 'supplier_address']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('purchase_order_items');
        Schema::dropIfExists('purchase_order_clients');
        
        Schema::table('purchase_orders', function (Blueprint $table) {
            $table->json('items')->nullable();
            $table->decimal('total_amount', 10, 2)->nullable();
            $table->string('supplier_name');
            $table->text('supplier_address');
        });
    }
};

<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Rename current purchase_orders to client_purchase_orders
        Schema::rename('purchase_orders', 'client_purchase_orders');
        
        // Create supplier_purchase_orders table
        Schema::create('supplier_purchase_orders', function (Blueprint $table) {
            $table->id();
            $table->string('po_number')->unique();
            $table->string('supplier_name');
            $table->enum('status', ['pending', 'ordered', 'partial', 'received', 'cancelled'])->default('pending');
            $table->date('expected_delivery_date');
            $table->text('remarks')->nullable();
            $table->timestamps();
        });

        // Create supplier_purchase_order_items table
        Schema::create('supplier_purchase_order_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('supplier_purchase_order_id')->constrained()->cascadeOnDelete();
            $table->foreignId('inventory_id')->constrained();
            $table->integer('quantity');
            $table->integer('quantity_received')->default(0);
            $table->decimal('unit_price', 10, 2);
            $table->decimal('total', 12, 2);
            $table->string('uom')->nullable(); // Unit of Measure
            $table->text('remarks')->nullable();
            $table->timestamps();
        });

        // Add allocation columns to inventories table
        Schema::table('inventories', function (Blueprint $table) {
            $table->integer('allocated_quantity')->default(0)->after('quantity'); // Reserved for client orders
            $table->integer('incoming_quantity')->default(0)->after('allocated_quantity'); // Expected from suppliers
        });

        // Rename purchase_order_clients to client_purchase_order_clients
        Schema::rename('purchase_order_clients', 'client_purchase_order_clients');
        
        // Update foreign key in client_purchase_order_clients
        Schema::table('client_purchase_order_clients', function (Blueprint $table) {
            $table->dropForeign(['purchase_order_id']);
            $table->renameColumn('purchase_order_id', 'client_purchase_order_id');
            $table->foreign('client_purchase_order_id')->references('id')->on('client_purchase_orders')->cascadeOnDelete();
        });

        // Rename purchase_order_items to client_purchase_order_items
        Schema::rename('purchase_order_items', 'client_purchase_order_items');
        
        // Update foreign key in client_purchase_order_items
        Schema::table('client_purchase_order_items', function (Blueprint $table) {
            $table->dropForeign(['purchase_order_client_id']);
            $table->renameColumn('purchase_order_client_id', 'client_purchase_order_client_id');
            $table->foreign('client_purchase_order_client_id')->references('id')->on('client_purchase_order_clients')->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('inventories', function (Blueprint $table) {
            $table->dropColumn(['allocated_quantity', 'incoming_quantity']);
        });

        Schema::table('client_purchase_order_items', function (Blueprint $table) {
            $table->dropForeign(['client_purchase_order_client_id']);
            $table->renameColumn('client_purchase_order_client_id', 'purchase_order_client_id');
            $table->foreign('purchase_order_client_id')->references('id')->on('client_purchase_order_clients')->cascadeOnDelete();
        });

        Schema::rename('client_purchase_order_items', 'purchase_order_items');

        Schema::table('client_purchase_order_clients', function (Blueprint $table) {
            $table->dropForeign(['client_purchase_order_id']);
            $table->renameColumn('client_purchase_order_id', 'purchase_order_id');
            $table->foreign('purchase_order_id')->references('id')->on('client_purchase_orders')->cascadeOnDelete();
        });

        Schema::rename('client_purchase_order_clients', 'purchase_order_clients');

        Schema::dropIfExists('supplier_purchase_order_items');
        Schema::dropIfExists('supplier_purchase_orders');
        
        Schema::rename('client_purchase_orders', 'purchase_orders');
    }
};

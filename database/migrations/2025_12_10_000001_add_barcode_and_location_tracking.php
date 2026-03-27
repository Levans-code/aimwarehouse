<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Add barcode and detailed location tracking to inventories
        Schema::table('inventories', function (Blueprint $table) {
            $table->string('barcode')->nullable()->unique()->after('sku');
            $table->string('qr_code')->nullable()->after('barcode');
            $table->string('bin_location')->nullable()->after('location_id'); // Specific bin within warehouse
            $table->string('zone')->nullable()->after('bin_location'); // Zone/Area within warehouse
            $table->string('aisle')->nullable()->after('zone');
            $table->string('rack')->nullable()->after('aisle');
            $table->string('shelf')->nullable()->after('rack');
        });

        // Create picking_lists table
        Schema::create('picking_lists', function (Blueprint $table) {
            $table->id();
            $table->string('picking_list_number')->unique();
            $table->foreignId('client_purchase_order_id')->nullable()->constrained()->cascadeOnDelete();
            $table->foreignId('delivery_id')->nullable()->constrained()->cascadeOnDelete();
            $table->enum('status', ['pending', 'in_progress', 'completed', 'cancelled'])->default('pending');
            $table->foreignId('assigned_to_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('started_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        // Create picking_list_items table
        Schema::create('picking_list_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('picking_list_id')->constrained()->cascadeOnDelete();
            $table->foreignId('inventory_id')->constrained();
            $table->integer('quantity_requested');
            $table->integer('quantity_picked')->default(0);
            $table->string('from_bin_location')->nullable();
            $table->boolean('is_picked')->default(false);
            $table->timestamp('picked_at')->nullable();
            $table->string('picked_barcode')->nullable(); // Scanned barcode for verification
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        // Create putaway_tasks table (for receiving and storage)
        Schema::create('putaway_tasks', function (Blueprint $table) {
            $table->id();
            $table->string('putaway_task_number')->unique();
            $table->foreignId('supplier_purchase_order_id')->nullable()->constrained()->cascadeOnDelete();
            $table->foreignId('delivery_id')->nullable()->constrained()->cascadeOnDelete();
            $table->enum('status', ['pending', 'in_progress', 'completed', 'cancelled'])->default('pending');
            $table->foreignId('assigned_to_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('started_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        // Create putaway_task_items table
        Schema::create('putaway_task_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('putaway_task_id')->constrained()->cascadeOnDelete();
            $table->foreignId('inventory_id')->constrained();
            $table->integer('quantity_to_putaway');
            $table->integer('quantity_putaway')->default(0);
            $table->string('to_bin_location')->nullable();
            $table->string('to_zone')->nullable();
            $table->string('to_aisle')->nullable();
            $table->string('to_rack')->nullable();
            $table->string('to_shelf')->nullable();
            $table->boolean('is_putaway')->default(false);
            $table->timestamp('putaway_at')->nullable();
            $table->string('scanned_barcode')->nullable(); // Scanned barcode for verification
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        // Add barcode to warehouse_locations for location scanning
        Schema::table('warehouse_locations', function (Blueprint $table) {
            $table->string('location_barcode')->nullable()->unique()->after('name');
        });

        // Create material_tags table (for printing labels)
        Schema::create('material_tags', function (Blueprint $table) {
            $table->id();
            $table->foreignId('inventory_id')->constrained()->cascadeOnDelete();
            $table->string('tag_number')->unique();
            $table->string('barcode')->unique();
            $table->string('qr_code')->nullable();
            $table->integer('quantity_on_tag');
            $table->string('batch_number')->nullable();
            $table->date('printed_date');
            $table->foreignId('printed_by_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->enum('status', ['active', 'used', 'cancelled'])->default('active');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('material_tags');
        Schema::table('warehouse_locations', function (Blueprint $table) {
            $table->dropColumn('location_barcode');
        });
        Schema::dropIfExists('putaway_task_items');
        Schema::dropIfExists('putaway_tasks');
        Schema::dropIfExists('picking_list_items');
        Schema::dropIfExists('picking_lists');
        
        Schema::table('inventories', function (Blueprint $table) {
            $table->dropColumn([
                'barcode',
                'qr_code',
                'bin_location',
                'zone',
                'aisle',
                'rack',
                'shelf'
            ]);
        });
    }
};

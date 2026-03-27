<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Add new fields to inventories table matching Excel MASTER FILE
        Schema::table('inventories', function (Blueprint $table) {
            $table->string('classification', 50)->nullable()->after('category')->comment('SPAREPARTS, SERVICES, etc.');
            $table->string('vendor')->nullable()->after('classification')->comment('Supplier/Vendor name');
            $table->string('batch_serial_lot', 100)->nullable()->after('vendor')->comment('Batch/Serial/Lot number');
            $table->date('expiration_date')->nullable()->after('batch_serial_lot')->comment('Expiration date');
            $table->integer('beginning_balance')->default(0)->after('quantity')->comment('Opening stock');
            $table->decimal('total_value', 15, 2)->default(0)->after('price')->comment('Total inventory value (calculated)');
            $table->enum('supply_status', ['IN STOCK', 'LOW STOCK', 'OUT OF STOCK'])->default('IN STOCK')->after('low_stock_threshold');
            $table->string('status', 100)->nullable()->after('notes')->comment('NEW DELIVERY, NO INPUT IN ODOO, etc.');
            $table->string('po_number', 50)->nullable()->after('status')->comment('Purchase order number');
            $table->string('client')->nullable()->after('po_number')->comment('Client/Customer');
            $table->string('machine')->nullable()->after('client')->comment('Machine details');
            $table->text('remarks')->nullable()->after('machine')->comment('Additional remarks');
            
            $table->index(['classification']);
            $table->index(['vendor']);
            $table->index(['supply_status']);
            $table->index(['expiration_date']);
        });

        // Create inventory_transactions table for all transaction types
        Schema::create('inventory_transactions', function (Blueprint $table) {
            $table->id();
            $table->enum('type', ['INCOMING', 'OUTGOING', 'RETURNED', 'WARRANTY', 'EXPIRED', 'DROPSHIP', 'PARTS_OUT'])->index();
            $table->foreignId('inventory_id')->constrained()->onDelete('cascade');
            $table->string('reference_number')->nullable()->index()->comment('MR, DR, SI, Invoice, PO numbers');
            $table->integer('quantity');
            $table->decimal('unit_cost', 10, 2)->nullable();
            $table->decimal('total_cost', 15, 2)->nullable();
            $table->date('transaction_date');
            $table->string('requested_by')->nullable();
            $table->string('received_by')->nullable();
            $table->string('verified_by')->nullable();
            $table->string('customer')->nullable();
            $table->string('location')->nullable()->comment('Delivery/pickup location');
            $table->string('dr_number')->nullable()->comment('Delivery receipt number');
            $table->string('invoice_number')->nullable();
            $table->string('odoo_reference')->nullable()->index();
            $table->string('transmittal_number')->nullable();
            $table->string('purpose')->nullable();
            $table->string('machine_details')->nullable();
            $table->integer('ageing_days')->nullable()->comment('For returns');
            $table->date('returned_date')->nullable()->comment('For warranty/returns');
            $table->text('remarks')->nullable();
            $table->timestamps();
            
            $table->index(['transaction_date']);
            $table->index(['customer']);
        });

        // Create inventory_services table (separate from parts inventory)
        Schema::create('inventory_services', function (Blueprint $table) {
            $table->id();
            $table->text('description');
            $table->integer('quantity')->default(1);
            $table->string('classification')->default('SERVICES');
            $table->string('category')->default('SERVICES');
            $table->string('uom', 20)->default('LOT/S');
            $table->string('customer');
            $table->string('location')->nullable();
            $table->string('customer_po_number')->nullable();
            $table->date('customer_po_date')->nullable();
            $table->string('dr_number')->nullable();
            $table->string('si_number')->nullable();
            $table->date('invoice_date')->nullable();
            $table->decimal('vat_amount', 15, 2)->default(0);
            $table->decimal('vat_exclusive', 15, 2)->default(0);
            $table->decimal('amount_with_vat', 15, 2);
            $table->date('delivery_date')->nullable();
            $table->string('driver')->nullable();
            $table->text('remarks')->nullable();
            $table->timestamps();
            
            $table->index(['customer']);
            $table->index(['invoice_date']);
            $table->index(['delivery_date']);
        });
    }

    public function down(): void
    {
        Schema::table('inventories', function (Blueprint $table) {
            $table->dropIndex(['classification']);
            $table->dropIndex(['vendor']);
            $table->dropIndex(['supply_status']);
            $table->dropIndex(['expiration_date']);
            
            $table->dropColumn([
                'classification',
                'vendor',
                'batch_serial_lot',
                'expiration_date',
                'beginning_balance',
                'total_value',
                'supply_status',
                'status',
                'po_number',
                'client',
                'machine',
                'remarks',
            ]);
        });

        Schema::dropIfExists('inventory_transactions');
        Schema::dropIfExists('inventory_services');
    }
};

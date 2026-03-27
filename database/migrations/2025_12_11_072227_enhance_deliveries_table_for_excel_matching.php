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
            // Add no_of_days column for delivery time tracking
            if (!Schema::hasColumn('deliveries', 'no_of_days')) {
                $table->integer('no_of_days')->nullable()->after('driver')->comment('Calculated: delivery_date_to_customer - rr_date');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('deliveries', function (Blueprint $table) {
            if (Schema::hasColumn('deliveries', 'no_of_days')) {
                $table->dropColumn('no_of_days');
            }
        });
    }
};

<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * One row: free shipping over a subtotal, and the banner that announces it.
     */
    public function up(): void
    {
        Schema::create('shipping_offers', function (Blueprint $table) {
            $table->id();
            $table->boolean('is_enabled')->default(false);
            $table->char('currency', 3)->default('USD');
            $table->unsignedInteger('threshold_minor')->default(20000);
            $table->string('banner_text', 120)->default('Free shipping on orders over {threshold}');
            $table->timestamps();
        });
    }

    /**
     * Down migrations are intentionally omitted.
     *
     * This project does not use rollback migrations. Data loss from dropping tables
     * in production is unacceptable; undo a change with a new forward migration.
     */
    public function down(): void {}
};

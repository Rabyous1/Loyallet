<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('loyalty_programs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('merchant_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->string('type', 16)->default('points');
            $table->string('primary_color', 16)->default('#C9A84C');
            $table->string('secondary_color', 16)->default('#8B6914');
            $table->string('logo_path')->nullable();
            $table->string('reward_title')->nullable();
            $table->unsignedSmallInteger('stamps_required')->nullable();
            $table->unsignedInteger('reward_cost_points')->nullable()->default(500);
            $table->unsignedInteger('points_per_visit')->default(50);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('loyalty_programs');
    }
};

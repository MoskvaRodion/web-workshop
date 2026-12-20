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
        Schema::create('work_likes', function (Blueprint $table) {
            $table->id();
            $table->foreignId("work_id")->constrained('works')->cascadeOnDelete();
            $table->uuid('visitor_id');
            $table->unique(['work_id', 'visitor_id']);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('work_likes');
    }
};

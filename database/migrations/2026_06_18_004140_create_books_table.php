<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('books', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')->constrained()->restrictOnDelete();
            $table->string('title');
            $table->string('author');
            $table->string('publisher')->nullable();
            $table->string('isbn', 20)->nullable()->unique();
            $table->year('year')->nullable();
            $table->text('description')->nullable();
            $table->string('cover_image')->nullable();
            $table->unsignedSmallInteger('stock')->default(1);
            $table->unsignedSmallInteger('total_stock')->default(1);
            $table->unsignedSmallInteger('pages')->nullable();
            $table->string('language', 10)->default('Indonesia');
            $table->string('location')->nullable()->comment('Nomor rak/lokasi buku');
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index(['title', 'author']);
            $table->index('category_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('books');
    }
};

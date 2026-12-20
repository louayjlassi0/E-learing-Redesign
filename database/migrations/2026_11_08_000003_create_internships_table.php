<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('internships', function (Blueprint $table) {
            $table->id();
            $table->foreignId('posted_by')->constrained('users')->cascadeOnDelete();
            $table->string('title');
            $table->string('company');
            $table->string('location');
            $table->string('mode');                       // Remote | Hybrid | On-site
            $table->string('duration');
            $table->json('skills')->nullable();
            $table->text('description');
            $table->string('status')->default('pending'); // pending | open | rejected
            $table->timestamps();
        });

        Schema::create('applications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('internship_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete(); // the student
            $table->string('status')->default('pending');                  // pending | accepted | rejected
            $table->text('cover_message')->nullable();
            $table->string('cv_path')->nullable();                         // private PDF
            $table->timestamps();
            $table->unique(['internship_id', 'user_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('applications');
        Schema::dropIfExists('internships');
    }
};

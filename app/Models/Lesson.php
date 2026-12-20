<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Lesson extends Model
{
    protected $fillable = ['title', 'position', 'content', 'video_url', 'pdf_path'];

    public function course(): BelongsTo
    {
        return $this->belongsTo(Course::class);
    }

    public function completedBy(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'lesson_completions')->withTimestamps();
    }

    public function quiz(): HasOne
    {
        return $this->hasOne(Quiz::class);
    }

    /** True when the lesson has a quiz with at least one question. */
    public function hasQuiz(): bool
    {
        $quiz = $this->quiz;

        if (! $quiz) {
            return false;
        }

        return $quiz->relationLoaded('questions') ? $quiz->questions->isNotEmpty() : $quiz->questions()->exists();
    }

    /** Short label such as "Reading · Video · Quiz". */
    public function kind(): string
    {
        return collect([
            $this->content ? 'Reading' : null,
            $this->video_url ? 'Video' : null,
            $this->pdf_path ? 'PDF' : null,
            $this->hasQuiz() ? 'Quiz' : null,
        ])->filter()->implode(' · ') ?: 'Lesson';
    }

    /** Returns a YouTube embed URL, or null for any other kind of link. */
    public function embedUrl(): ?string
    {
        if (! $this->video_url) {
            return null;
        }

        if (preg_match('~(?:youtube\.com/watch\?v=|youtu\.be/|youtube\.com/embed/)([A-Za-z0-9_-]{11})~', $this->video_url, $m)) {
            return 'https://www.youtube.com/embed/' . $m[1];
        }

        return null;
    }
}

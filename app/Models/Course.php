<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\DB;

class Course extends Model
{
    protected $fillable = ['title', 'category', 'level', 'lessons', 'description', 'status'];

    public const CATEGORIES = ['Tech', 'Data', 'Design', 'Business'];
    public const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

    public function teacher(): BelongsTo
    {
        return $this->belongsTo(User::class, 'teacher_id');
    }

    public function students(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'enrollments')->withPivot('progress', 'completed_at')->withTimestamps();
    }

    public function lessonItems(): HasMany
    {
        return $this->hasMany(Lesson::class);
    }

    public function reviews(): HasMany
    {
        return $this->hasMany(Review::class);
    }

    public function questions(): HasMany
    {
        return $this->hasMany(CourseQuestion::class);
    }

    /** URL of the cover image, or null. The hash changes with the file so browsers refresh it. */
    public function coverUrl(): ?string
    {
        return $this->cover_path
            ? route('covers.show', $this) . '?v=' . substr(md5($this->cover_path), 0, 8)
            : null;
    }

    public function scopePublished(Builder $query): Builder
    {
        return $query->where('status', 'published');
    }

    /** Compact array used by the React cards. Load teacher + withAvg('reviews','rating') + withCount(['students','reviews']) first. */
    public function toCard(): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'category' => $this->category,
            'level' => $this->level,
            'lessons' => $this->lessons,
            'description' => $this->description,
            'teacher' => $this->teacher->name ?? null,
            'cover' => $this->coverUrl(),
            'rating' => $this->reviews_avg_rating ? round((float) $this->reviews_avg_rating, 1) : null,
            'reviews' => (int) ($this->reviews_count ?? 0),
            'students' => (int) ($this->students_count ?? 0),
        ];
    }

    /**
     * Recalculate progress (done lessons / total lessons) and completion date.
     * No argument: all enrolled students and the lessons counter. With a user: only that student.
     */
    public function refreshProgress(?User $only = null): void
    {
        $total = $this->lessonItems()->count();

        if (! $only) {
            $this->update(['lessons' => $total]);
        }

        $done = DB::table('lesson_completions')
            ->join('lessons', 'lessons.id', '=', 'lesson_completions.lesson_id')
            ->where('lessons.course_id', $this->id)
            ->when($only, fn ($q) => $q->where('lesson_completions.user_id', $only->id))
            ->selectRaw('lesson_completions.user_id as uid, count(*) as total')
            ->groupBy('lesson_completions.user_id')
            ->pluck('total', 'uid');

        $studentIds = $only ? [$only->id] : $this->students()->pluck('users.id')->all();

        foreach ($studentIds as $id) {
            $percent = $total ? min(100, (int) round(($done[$id] ?? 0) / $total * 100)) : 0;

            DB::table('enrollments')
                ->where('course_id', $this->id)->where('user_id', $id)
                ->update([
                    'progress' => $percent,
                    'completed_at' => $percent >= 100 ? DB::raw('COALESCE(completed_at, CURRENT_TIMESTAMP)') : null,
                    'updated_at' => now(),
                ]);
        }
    }
}

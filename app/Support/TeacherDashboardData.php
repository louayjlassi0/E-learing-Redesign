<?php

namespace App\Support;

use App\Models\CourseQuestion;
use App\Models\User;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

/**
 * Extra live data for the redesigned teacher dashboard (resources/js/Pages/Teacher/Dashboard.jsx):
 * the teacher's courses, new enrollments per week, and unanswered student questions.
 */
class TeacherDashboardData
{
    public static function extras(User $teacher): array
    {
        return [
            'courses' => self::courses($teacher),
            'weekly' => self::weekly($teacher),
            'questions' => self::questions($teacher),
        ];
    }

    /** The teacher's courses with student count and average rating, most popular first. */
    private static function courses(User $teacher): Collection
    {
        return $teacher->courses()
            ->withCount('students')
            ->withAvg('reviews', 'rating')
            ->orderByDesc('students_count')
            ->take(5)->get()
            ->map(fn ($c) => [
                'id' => $c->id,
                'title' => $c->title,
                'category' => $c->category,
                'lessons' => $c->lessons,
                'students' => $c->students_count,
                'rating' => $c->reviews_avg_rating ? round((float) $c->reviews_avg_rating, 1) : null,
                'status' => $c->status,
            ])->values();
    }

    /** New enrollments per week over the last 8 weeks, oldest first. */
    private static function weekly(User $teacher): Collection
    {
        $weeks = 8;
        $start = now()->startOfWeek()->subWeeks($weeks - 1);

        // Bucket in PHP so it works on MySQL, Postgres and SQLite alike.
        $buckets = DB::table('enrollments')
            ->whereIn('course_id', $teacher->courses()->select('id'))
            ->where('created_at', '>=', $start)
            ->pluck('created_at')
            ->countBy(fn ($d) => (int) floor($start->diffInDays(Carbon::parse($d)->startOfWeek()) / 7));

        return collect(range(0, $weeks - 1))->map(fn ($i) => [
            'label' => 'W'.$start->copy()->addWeeks($i)->isoWeek(),
            'count' => (int) ($buckets[$i] ?? 0),
        ]);
    }

    /** The newest questions that still have no answer. */
    private static function questions(User $teacher): Collection
    {
        return CourseQuestion::whereIn('course_id', $teacher->courses()->select('id'))
            ->whereNull('answer')
            ->with(['user:id,name', 'course:id,title'])
            ->latest('id')->take(4)->get()
            ->map(fn ($q) => [
                'id' => $q->id,
                'course' => $q->course->title,
                'student' => $q->user->name,
                'text' => $q->body,
                'time' => $q->created_at->diffForHumans(),
            ])->values();
    }
}

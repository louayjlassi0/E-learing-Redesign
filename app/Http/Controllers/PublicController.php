<?php

namespace App\Http\Controllers;

use App\Models\Course;
use App\Models\Internship;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class PublicController extends Controller
{
    private function courseQuery()
    {
        return Course::published()->with('teacher:id,name')
            ->withAvg('reviews', 'rating')
            ->withCount(['students', 'reviews']);
    }

    public function home()
    {
        $perCategory = Course::published()->selectRaw('category, count(*) as total')->groupBy('category')->pluck('total', 'category');

        return Inertia::render('Home', [
            'categories' => collect(Course::CATEGORIES)->map(fn ($c) => ['name' => $c, 'count' => (int) ($perCategory[$c] ?? 0)])->values(),
            'places' => Internship::open()->distinct()->pluck('location')->values(),
            'stats' => [
                'courses' => Course::published()->count(),
                'students' => User::where('role', 'student')->count(),
                'teachers' => User::where('role', 'teacher')->count(),
                'offers' => Internship::open()->count(),
            ],
            'featured' => $this->courseQuery()->orderByDesc('students_count')->take(6)->get()->map->toCard()->values(),
            'offers' => Internship::open()->latest()->take(4)->get()->map->toCard()->values(),
        ]);
    }

    public function courses(Request $request)
    {
        $category = $request->query('category', 'All');
        $sort = $request->query('sort', 'popular');
        $q = trim((string) $request->query('q', ''));

        $query = $this->courseQuery()
            ->when($q !== '', fn ($query) => $query->where(
                fn ($w) => $w->where('title', 'like', "%{$q}%")->orWhere('description', 'like', "%{$q}%")
            ))
            ->when($category !== 'All', fn ($query) => $query->where('category', $category));

        match ($sort) {
            'rating' => $query->orderByDesc('reviews_avg_rating')->orderByDesc('reviews_count'),
            'newest' => $query->latest(),
            default => $query->orderByDesc('students_count')->orderByDesc('id'),
        };

        $perCategory = Course::published()->selectRaw('category, count(*) as total')->groupBy('category')->pluck('total', 'category');
        $counts = ['All' => (int) $perCategory->sum()];
        foreach (Course::CATEGORIES as $c) {
            $counts[$c] = (int) ($perCategory[$c] ?? 0);
        }

        return Inertia::render('Public/Courses', [
            'courses' => $query->get()->map->toCard()->values(),
            'filters' => ['q' => $q, 'category' => $category, 'sort' => $sort],
            'counts' => $counts,
            'meta' => [
                'courses' => Course::published()->count(),
                'lessons' => (int) Course::published()->sum('lessons'),
                'learners' => (int) DB::table('enrollments')->distinct()->count('user_id'),
            ],
        ]);
    }

    public function course(Request $request, Course $course)
    {
        $user = $request->user();

        abort_unless(
            $course->status === 'published' || ($user && ($user->isAdmin() || $course->teacher_id === $user->id)),
            404
        );

        $course->load('teacher:id,name')->loadAvg('reviews', 'rating')->loadCount(['students', 'reviews']);

        $lessons = $course->lessonItems()->with('quiz.questions')->orderBy('position')->get()->map(fn ($l) => [
            'id' => $l->id,
            'title' => $l->title,
            'kind' => $l->kind(),
        ])->values();

        $reviews = $course->reviews()->with('user:id,name,avatar_path')->latest()->get()->map(fn ($r) => [
            'id' => $r->id,
            'rating' => $r->rating,
            'comment' => $r->comment,
            'author' => $r->user->name,
            'avatar' => $r->user->avatarUrl(),
            'date' => $r->created_at->format('M j, Y'),
        ])->values();

        $enrollment = null;
        $myReview = null;

        if ($user && $user->isStudent()) {
            $row = $user->enrolledCourses()->where('courses.id', $course->id)->first();
            $enrollment = $row ? ['progress' => (int) $row->pivot->progress] : null;

            $mine = $course->reviews()->where('user_id', $user->id)->first();
            $myReview = $mine ? ['rating' => $mine->rating, 'comment' => $mine->comment] : null;
        }

        return Inertia::render('Public/Course', [
            'course' => $course->toCard() + ['status' => $course->status],
            'lessons' => $lessons,
            'reviews' => $reviews,
            'enrollment' => $enrollment,
            'myReview' => $myReview,
            'viewer' => $user?->role ?? 'guest',
        ]);
    }

    public function internships(Request $request)
    {
        $mode = $request->query('mode', 'All');
        $q = trim((string) $request->query('q', ''));

        $offers = Internship::open()
            ->when($q !== '', fn ($query) => $query->where(
                fn ($w) => $w->where('title', 'like', "%{$q}%")
                    ->orWhere('company', 'like', "%{$q}%")
                    ->orWhere('skills', 'like', "%{$q}%")
            ))
            ->when($mode !== 'All', fn ($query) => $query->where('mode', $mode))
            ->latest()->get()->map->toCard()->values();

        $perMode = Internship::open()->selectRaw('mode, count(*) as total')->groupBy('mode')->pluck('total', 'mode');
        $counts = ['All' => (int) $perMode->sum()];
        foreach (Internship::MODES as $m) {
            $counts[$m] = (int) ($perMode[$m] ?? 0);
        }

        return Inertia::render('Public/Internships', [
            'offers' => $offers,
            'filters' => ['q' => $q, 'mode' => $mode],
            'counts' => $counts,
            'meta' => [
                'offers' => Internship::open()->count(),
                'companies' => Internship::open()->distinct()->count('company'),
                'places' => Internship::open()->distinct()->count('location'),
            ],
        ]);
    }

    public function internship(Request $request, Internship $internship)
    {
        $user = $request->user();

        abort_unless(
            $internship->status === 'open' || ($user && ($user->isAdmin() || $internship->posted_by === $user->id)),
            404
        );

        $internship->load('poster:id,name');

        $application = null;
        if ($user && $user->isStudent()) {
            $a = $user->applications()->where('internship_id', $internship->id)->first();
            $application = $a ? ['id' => $a->id, 'status' => $a->status] : null;
        }

        return Inertia::render('Public/Internship', [
            'offer' => $internship->toCard() + [
                'poster' => $internship->poster->name,
                'date' => $internship->created_at->format('M j, Y'),
                'status' => $internship->status,
            ],
            'viewer' => $user?->role ?? 'guest',
            'application' => $application,
        ]);
    }
}

<?php

namespace App\Support;

use App\Models\Application;
use App\Models\Course;
use App\Models\Internship;
use App\Models\User;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;

/**
 * Extra live data for the redesigned admin dashboard (resources/js/Pages/Admin/Dashboard.jsx).
 *
 * Matches this project: User.role (student|teacher|admin), Course.teacher, Internship.poster,
 * Application.student / Application.internship, and status = 'pending' for items waiting for review.
 */
class AdminDashboardData
{
    private const PENDING = 'pending';

    /** Everything the dashboard can show beyond `stats` and `perCourse`. */
    public static function extras(): array
    {
        return [
            'queue' => self::queue(),
            'activity' => self::activity(),
            'signups' => self::signups(),
            'roles' => self::roles(),
        ];
    }

    /** The newest items waiting for review (the dashboard shows 3). */
    private static function queue(): Collection
    {
        $courses = Course::with('teacher')->where('status', self::PENDING)->latest()->take(3)->get()
            ->map(fn ($c) => ['id' => $c->id, 'kind' => 'course', 'title' => $c->title, 'by' => $c->teacher?->name ?? '', 'at' => $c->created_at]);

        $offers = Internship::with('poster')->where('status', self::PENDING)->latest()->take(3)->get()
            ->map(fn ($o) => ['id' => $o->id, 'kind' => 'offer', 'title' => $o->title, 'by' => $o->company ?: ($o->poster?->name ?? ''), 'at' => $o->created_at]);

        return $courses->concat($offers)->sortByDesc('at')->take(3)->values()
            ->map(fn ($i) => collect($i)->except('at')->all());
    }

    /** A mixed "what just happened" feed, newest first. */
    private static function activity(): Collection
    {
        $users = User::latest()->take(5)->get()->map(fn ($u) => [
            'key' => "user{$u->id}", 'kind' => 'user',
            'text' => "{$u->name} joined as ".($u->role === 'teacher' ? 'a teacher' : ($u->role === 'admin' ? 'an admin' : 'a student')),
            'at' => $u->created_at,
        ]);

        $courses = Course::with('teacher')->latest()->take(5)->get()->map(fn ($c) => [
            'key' => "course{$c->id}", 'kind' => 'course',
            'text' => ($c->teacher?->name ?? 'A teacher')." submitted {$c->title}",
            'at' => $c->created_at,
        ]);

        $offers = Internship::with('poster')->latest()->take(5)->get()->map(fn ($o) => [
            'key' => "offer{$o->id}", 'kind' => 'offer',
            'text' => ($o->company ?: ($o->poster?->name ?? 'Someone')).' posted a new offer',
            'at' => $o->created_at,
        ]);

        $applications = Application::with(['student', 'internship'])->latest()->take(5)->get()->map(fn ($a) => [
            'key' => "application{$a->id}", 'kind' => 'application',
            'text' => ($a->student?->name ?? 'Someone').' applied to '.($a->internship?->title ?? 'an offer'),
            'at' => $a->created_at,
        ]);

        return $users->concat($courses)->concat($offers)->concat($applications)
            ->sortByDesc('at')->take(6)->values()
            ->map(fn ($i, $n) => [
                'id' => $n + 1,
                'kind' => $i['kind'],
                'text' => $i['text'],
                'time' => self::ago($i['at']),
            ]);
    }

    /** New accounts per week for the last 8 weeks, oldest first. */
    private static function signups(): Collection
    {
        $weeks = 8;
        $start = now()->startOfWeek()->subWeeks($weeks - 1);

        // Bucket in PHP so it works on MySQL, Postgres and SQLite alike.
        $buckets = User::where('created_at', '>=', $start)->pluck('created_at')
            ->countBy(fn ($d) => (int) floor($start->diffInDays(Carbon::parse($d)->startOfWeek()) / 7));

        return collect(range(0, $weeks - 1))->map(fn ($i) => [
            'label' => 'W'.$start->copy()->addWeeks($i)->isoWeek(),
            'count' => (int) ($buckets[$i] ?? 0),
        ]);
    }

    /** Accounts per role. */
    private static function roles(): array
    {
        $counts = User::selectRaw('role, count(*) as n')->groupBy('role')->pluck('n', 'role');

        return [
            'student' => (int) ($counts['student'] ?? 0),
            'teacher' => (int) ($counts['teacher'] ?? 0),
            'admin' => (int) ($counts['admin'] ?? 0),
        ];
    }

    private static function ago($date): string
    {
        $d = Carbon::parse($date);
        $m = $d->diffInMinutes(now());

        return match (true) {
            $m < 1 => 'now',
            $m < 60 => "{$m} min",
            $m < 1440 => intdiv($m, 60).' h',
            $m < 2880 => 'Yesterday',
            default => $d->format('d M'),
        };
    }
}

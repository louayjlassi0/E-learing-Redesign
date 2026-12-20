<?php

namespace App\Http\Controllers;

use App\Models\Application;
use App\Models\Course;
use App\Models\Internship;
use App\Models\User;
use App\Support\AdminDashboardData;
use App\Support\Notifier;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class AdminController extends Controller
{
    public function dashboard()
    {
        $perCourse = Course::published()->withCount('students')->orderByDesc('students_count')->get()
            ->map(fn ($c) => ['id' => $c->id, 'title' => $c->title, 'count' => $c->students_count])->values();

        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'users' => User::count(),
                'courses' => $perCourse->count(),
                'applications' => Application::count(),
                'waiting' => Course::where('status', 'pending')->count() + Internship::where('status', 'pending')->count(),
            ],
            'perCourse' => $perCourse,
            ...AdminDashboardData::extras(),
        ]);
    }

    /* ---------- Users ---------- */

    public function users(Request $request)
    {
        return Inertia::render('Admin/Users', [
            'users' => User::orderBy('name')->get()->map(fn ($u) => [
                'id' => $u->id, 'name' => $u->name, 'email' => $u->email, 'role' => $u->role, 'status' => $u->status, 'avatar' => $u->avatarUrl(),
                'isMe' => $u->id === $request->user()->id,
            ])->values(),
        ]);
    }

    public function storeUser(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:190', 'unique:users,email'],
            'role' => ['required', Rule::in(['student', 'teacher', 'admin'])],
        ]);

        $password = Str::password(12);
        User::create($data + ['password' => $password, 'status' => 'active']);

        return back()->with('status', "User created. Temporary password: {$password}");
    }

    public function toggleUser(Request $request, User $user)
    {
        abort_if($user->is($request->user()), 403);

        $user->update(['status' => $user->status === 'active' ? 'suspended' : 'active']);

        return back()->with('status', 'User updated.');
    }

    public function destroyUser(Request $request, User $user)
    {
        abort_if($user->is($request->user()), 403);

        if ($user->avatar_path) {
            Storage::delete($user->avatar_path);
        }

        $user->delete();

        return back()->with('status', 'User deleted.');
    }

    /* ---------- Moderation ---------- */

    public function moderation()
    {
        return Inertia::render('Admin/Moderation', [
            'courses' => Course::where('status', 'pending')->with('teacher:id,name')->get()->map(fn ($c) => [
                'id' => $c->id, 'title' => $c->title, 'teacher' => $c->teacher->name, 'category' => $c->category, 'lessons' => $c->lessons,
            ])->values(),
            'offers' => Internship::where('status', 'pending')->with('poster:id,name')->get()->map(fn ($i) => [
                'id' => $i->id, 'title' => $i->title, 'company' => $i->company, 'poster' => $i->poster->name,
            ])->values(),
        ]);
    }

    public function reviewCourse(Request $request, Course $course)
    {
        $data = $request->validate(['decision' => ['required', Rule::in(['approve', 'reject'])]]);

        $course->update(['status' => $data['decision'] === 'approve' ? 'published' : 'rejected']);

        $approved = $data['decision'] === 'approve';
        Notifier::send(
            $course->teacher,
            $approved ? 'Your course was approved' : 'Your course was rejected',
            '"' . $course->title . '" ' . ($approved ? 'is now public in the catalog.' : 'was rejected by an admin.'),
            route('teacher.courses')
        );

        return back()->with('status', 'Course reviewed.');
    }

    public function reviewInternship(Request $request, Internship $internship)
    {
        $data = $request->validate(['decision' => ['required', Rule::in(['approve', 'reject'])]]);

        $internship->update(['status' => $data['decision'] === 'approve' ? 'open' : 'rejected']);

        $approved = $data['decision'] === 'approve';
        Notifier::send(
            $internship->poster,
            $approved ? 'Your offer was approved' : 'Your offer was rejected',
            '"' . $internship->title . '" ' . ($approved ? 'is now open for applications.' : 'was rejected by an admin.'),
            route('teacher.offers')
        );

        return back()->with('status', 'Offer reviewed.');
    }
}

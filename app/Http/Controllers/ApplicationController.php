<?php

namespace App\Http\Controllers;

use App\Models\Application;
use App\Support\Notifier;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;

class ApplicationController extends Controller
{
    /** Applicant, the teacher who posted the offer, or an admin (read only). */
    private function viewer(Request $request, Application $application): void
    {
        $user = $request->user();

        abort_unless(
            $user->isAdmin() || $application->user_id === $user->id || $application->internship->posted_by === $user->id,
            403
        );
    }

    public function show(Request $request, Application $application)
    {
        $this->viewer($request, $application);

        $user = $request->user();
        $application->load(['student:id,name,email,avatar_path', 'internship', 'messages.user:id,name,avatar_path']);

        $isOwner = $application->internship->posted_by === $user->id;

        return Inertia::render('Applications/Show', [
            'application' => [
                'id' => $application->id,
                'status' => $application->status,
                'message' => $application->cover_message,
                'cv' => $application->cv_path ? route('applications.cv', $application) : null,
                'date' => $application->created_at->format('M j, Y'),
            ],
            'student' => ['name' => $application->student->name, 'email' => $application->student->email, 'avatar' => $application->student->avatarUrl()],
            'internship' => [
                'id' => $application->internship->id,
                'title' => $application->internship->title,
                'company' => $application->internship->company,
                'location' => $application->internship->location,
            ],
            'messages' => $application->messages->map(fn ($m) => [
                'id' => $m->id,
                'body' => $m->body,
                'author' => $m->user->name,
                'avatar' => $m->user->avatarUrl(),
                'mine' => $m->user_id === $user->id,
                'time' => $m->created_at->format('M j, H:i'),
            ])->values(),
            'canDecide' => $isOwner && $application->status === 'pending',
            'canMessage' => ! $user->isAdmin(),
            'backUrl' => $user->isAdmin() ? route('admin.dashboard') : ($user->isTeacher() ? route('teacher.applications') : route('student.applications')),
        ]);
    }

    public function message(Request $request, Application $application)
    {
        $user = $request->user();
        $application->loadMissing('internship.poster', 'student');

        abort_unless(
            $application->user_id === $user->id || $application->internship->posted_by === $user->id,
            403
        );

        $data = $request->validate(['body' => ['required', 'string', 'max:2000']]);

        $application->messages()->create(['user_id' => $user->id, 'body' => $data['body']]);

        // Tell the other person in the conversation
        $recipient = $user->id === $application->user_id ? $application->internship->poster : $application->student;

        Notifier::send(
            $recipient,
            'New message about ' . $application->internship->title,
            $user->name . ': ' . Str::limit($data['body'], 120),
            route('applications.show', $application)
        );

        return back();
    }

    public function cv(Request $request, Application $application)
    {
        $this->viewer($request, $application);

        abort_unless($application->cv_path && Storage::exists($application->cv_path), 404);

        $application->load('student:id,name');

        return Storage::response($application->cv_path, 'cv-' . Str::slug($application->student->name) . '.pdf');
    }
}

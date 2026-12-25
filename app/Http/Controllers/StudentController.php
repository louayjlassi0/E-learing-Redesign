<?php

namespace App\Http\Controllers;

use App\Models\Application;
use App\Models\Course;
use App\Models\Internship;
use App\Models\Lesson;
use App\Support\Notifier;
use App\Support\StudentDashboardData;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;

class StudentController extends Controller
{
    public function dashboard(Request $request)
    {
        $user = $request->user();

        $enrolled = $user->enrolledCourses()->with('teacher:id,name')->get();
        $applications = $user->applications()->with('internship:id,title,company')->latest()->get();

        $courses = Course::published()
            ->whereNotIn('id', $enrolled->pluck('id'))
            ->with('teacher:id,name')->withAvg('reviews', 'rating')->withCount(['students', 'reviews'])
            ->latest()->take(3)->get();

        $offers = Internship::open()
            ->whereNotIn('id', $applications->pluck('internship_id'))
            ->latest()->take(3)->get();

        return Inertia::render('Student/Dashboard', [
            // Extra dashboard data, used only if app/Support/StudentDashboardData.php is in the project
            ...(class_exists(StudentDashboardData::class) ? StudentDashboardData::extras($user) : []),
            'stats' => [
                'courses' => $enrolled->count(),
                'progress' => $enrolled->count() ? (int) round($enrolled->avg('pivot.progress')) : 0,
                'applications' => $applications->count(),
                'accepted' => $applications->where('status', 'accepted')->count(),
            ],
            'enrolled' => $enrolled->map(fn ($c) => [
                'id' => $c->id, 'title' => $c->title, 'teacher' => $c->teacher->name, 'progress' => (int) $c->pivot->progress,
            ])->values(),
            'courses' => $courses->map->toCard()->values(),
            'offers' => $offers->map->toCard()->values(),
            'applications' => $applications->take(3)->map(fn ($a) => [
                'id' => $a->id, 'title' => $a->internship->title, 'company' => $a->internship->company, 'status' => $a->status,
            ])->values(),
        ]);
    }

    /* ---------- My courses ---------- */

    public function courses(Request $request)
    {
        $courses = $request->user()->enrolledCourses()->with('teacher:id,name')->get()->map(fn ($c) => [
            'id' => $c->id,
            'title' => $c->title,
            'teacher' => $c->teacher->name,
            'category' => $c->category,
            'lessons' => $c->lessons,
            'progress' => (int) $c->pivot->progress,
        ])->values();

        return Inertia::render('Student/Courses', compact('courses'));
    }

    public function enroll(Request $request, Course $course)
    {
        abort_unless($course->status === 'published', 404);

        $request->user()->enrolledCourses()->syncWithoutDetaching([$course->id]);
        $course->refreshProgress($request->user());

        return redirect()->route('student.course', $course)->with('status', 'You are enrolled. Start with the first lesson.');
    }

    private function enrolledOrFail(Request $request, Course $course): void
    {
        abort_unless(
            $request->user()->enrolledCourses()->where('courses.id', $course->id)->exists(),
            403,
            'Enroll in this course first.'
        );
    }

    public function course(Request $request, Course $course)
    {
        $this->enrolledOrFail($request, $course);
        $user = $request->user();

        $lessons = $course->lessonItems()->with('quiz.questions')->orderBy('position')->get();
        $done = $user->completedLessons()->where('lessons.course_id', $course->id)->pluck('lessons.id');

        $course->load('teacher:id,name');
        $progress = (int) $user->enrolledCourses()->where('courses.id', $course->id)->first()->pivot->progress;
        $next = $lessons->first(fn ($l) => ! $done->contains($l->id)) ?? $lessons->first();

        $questions = $course->questions()->with('user:id,name,avatar_path')->latest()->get()->map(fn ($q) => [
            'id' => $q->id,
            'body' => $q->body,
            'author' => $q->user->name,
            'avatar' => $q->user->avatarUrl(),
            'mine' => $q->user_id === $user->id,
            'time' => $q->created_at->diffForHumans(),
            'answer' => $q->answer,
            'answeredAt' => $q->answered_at?->diffForHumans(),
        ])->values();

        return Inertia::render('Student/Course', [
            'course' => [
                'id' => $course->id, 'title' => $course->title, 'description' => $course->description,
                'category' => $course->category, 'level' => $course->level, 'teacher' => $course->teacher->name,
            ],
            'lessons' => $lessons->map(fn ($l) => [
                'id' => $l->id,
                'title' => $l->title,
                'kind' => $l->kind(),
                'done' => $done->contains($l->id),
            ])->values(),
            'progress' => $progress,
            'nextId' => $next?->id,
            'questions' => $questions,
        ]);
    }

    public function lesson(Request $request, Course $course, Lesson $lesson)
    {
        $this->enrolledOrFail($request, $course);
        abort_unless($lesson->course_id === $course->id, 404);
        $user = $request->user();

        $lessons = $course->lessonItems()->orderBy('position')->get();
        $index = $lessons->search(fn ($l) => $l->id === $lesson->id);

        $prev = $index > 0 ? $lessons[$index - 1] : null;
        $next = $lessons[$index + 1] ?? null;

        // For the side list: which lessons of this course the student has finished
        $done = $user->completedLessons()->where('lessons.course_id', $course->id)->pluck('lessons.id')->flip();

        // Quiz (correct answers are only sent after the student has passed)
        $quiz = $lesson->quiz()->with(['questions' => fn ($q) => $q->orderBy('position')])->first();
        $hasQuiz = $quiz && $quiz->questions->isNotEmpty();
        $attempt = null;

        if ($hasQuiz) {
            $last = $quiz->attempts()->where('user_id', $user->id)->latest('id')->first();

            if ($last) {
                $attempt = [
                    'score' => $last->score,
                    'passed' => $last->passed,
                    'results' => $quiz->questions->map(fn ($q) => [
                        'id' => $q->id,
                        'chosen' => (int) ($last->answers[$q->id] ?? -1),
                        'right' => (int) ($last->answers[$q->id] ?? -1) === (int) $q->correct_index,
                        'correct' => $last->passed ? (int) $q->correct_index : null,
                        'explanation' => $last->passed ? $q->explanation : null,
                    ])->values(),
                ];
            }
        }

        return Inertia::render('Student/Lesson', [
            'course' => ['id' => $course->id, 'title' => $course->title],
            'lesson' => [
                'id' => $lesson->id,
                'title' => $lesson->title,
                'content' => $lesson->content,
                'video_url' => $lesson->video_url,
                'embed' => $lesson->embedUrl(),
                'pdf' => $lesson->pdf_path ? route('lessons.pdf', $lesson) : null,
            ],
            'lessons' => $lessons->map(fn ($l) => [
                'id' => $l->id,
                'title' => $l->title,
                'done' => $done->has($l->id),
            ])->values(),
            'prev' => $prev ? ['id' => $prev->id, 'title' => $prev->title] : null,
            'next' => $next ? ['id' => $next->id, 'title' => $next->title] : null,
            'isDone' => $user->completedLessons()->where('lessons.id', $lesson->id)->exists(),
            'position' => $index + 1,
            'total' => $lessons->count(),
            'quiz' => $hasQuiz ? [
                'passScore' => $quiz->pass_score,
                'questions' => $quiz->questions->map(fn ($q) => [
                    'id' => $q->id, 'question' => $q->question, 'options' => $q->options,
                ])->values(),
            ] : null,
            'attempt' => $attempt,
        ]);
    }

    public function toggleLesson(Request $request, Lesson $lesson)
    {
        $course = $lesson->course;
        $this->enrolledOrFail($request, $course);

        if ($lesson->hasQuiz()) {
            return back()->with('status', 'Pass the quiz to complete this lesson.');
        }

        $request->user()->completedLessons()->toggle($lesson->id);
        $course->refreshProgress($request->user());

        return back();
    }

    public function submitQuiz(Request $request, Lesson $lesson)
    {
        $course = $lesson->course;
        $this->enrolledOrFail($request, $course);
        $user = $request->user();

        $quiz = $lesson->quiz()->with('questions')->first();
        abort_unless($quiz && $quiz->questions->isNotEmpty(), 404);

        $request->validate(['answers' => ['required', 'array']]);
        $answers = $request->input('answers', []);

        $correct = 0;
        $stored = [];

        foreach ($quiz->questions as $q) {
            $chosen = isset($answers[$q->id]) ? (int) $answers[$q->id] : -1;
            $stored[$q->id] = $chosen;

            if ($chosen === (int) $q->correct_index) {
                $correct++;
            }
        }

        $score = (int) round($correct / $quiz->questions->count() * 100);
        $passed = $score >= $quiz->pass_score;

        $quiz->attempts()->create(['user_id' => $user->id, 'score' => $score, 'passed' => $passed, 'answers' => $stored]);

        if ($passed) {
            $user->completedLessons()->syncWithoutDetaching([$lesson->id]);
            $course->refreshProgress($user);
        }

        return back()->with('status', $passed
            ? "Quiz passed with {$score}%. This lesson is complete."
            : "You scored {$score}%. You need {$quiz->pass_score}% to pass. Try again!");
    }

    /* ---------- Ask the teacher ---------- */

    public function ask(Request $request, Course $course)
    {
        $this->enrolledOrFail($request, $course);
        $user = $request->user();

        $data = $request->validate(['body' => ['required', 'string', 'max:2000']]);

        $course->questions()->create(['user_id' => $user->id, 'body' => $data['body']]);

        Notifier::send(
            $course->teacher,
            'New question on ' . $course->title,
            $user->name . ' asked: ' . Str::limit($data['body'], 120),
            route('teacher.questions')
        );

        return back()->with('status', 'Your question was sent to the teacher.');
    }

    /* ---------- Reviews and certificate ---------- */

    public function review(Request $request, Course $course)
    {
        $this->enrolledOrFail($request, $course);

        $data = $request->validate([
            'rating' => ['required', 'integer', 'between:1,5'],
            'comment' => ['nullable', 'string', 'max:1000'],
        ]);

        $course->reviews()->updateOrCreate(['user_id' => $request->user()->id], $data);

        return back()->with('status', 'Thanks for your review.');
    }

    public function certificate(Request $request, Course $course)
    {
        $user = $request->user();
        $row = $user->enrolledCourses()->where('courses.id', $course->id)->first();

        abort_unless($row && (int) $row->pivot->progress >= 100, 403, 'Finish all lessons to get the certificate.');

        $course->load('teacher:id,name');

        return Inertia::render('Student/Certificate', [
            'student' => $user->name,
            'course' => $course->title,
            'teacher' => $course->teacher->name,
            'lessons' => $course->lessons,
            'date' => Carbon::parse($row->pivot->completed_at ?? now())->format('F j, Y'),
            'code' => sprintf('AT-%04d-%04d', $course->id, $user->id),
        ]);
    }

    /* ---------- Internship applications ---------- */

    public function applications(Request $request)
    {
        $applications = $request->user()->applications()->with('internship:id,title,company')->latest()->get();

        return Inertia::render('Student/Applications', [
            'applications' => $applications->map(fn ($a) => [
                'id' => $a->id,
                'title' => $a->internship->title,
                'company' => $a->internship->company,
                'status' => $a->status,
                'date' => $a->created_at->format('Y-m-d'),
                'hasCv' => (bool) $a->cv_path,
            ])->values(),
        ]);
    }

    public function apply(Request $request, Internship $internship)
    {
        abort_unless($internship->status === 'open', 404);
        $user = $request->user();

        $data = $request->validate([
            'message' => ['nullable', 'string', 'max:3000'],
            'cv' => ['nullable', 'file', 'mimes:pdf', 'max:5120'], // 5 MB
        ]);

        $application = Application::firstOrNew([
            'internship_id' => $internship->id,
            'user_id' => $user->id,
        ]);

        if ($application->exists) {
            return redirect()->route('applications.show', $application)->with('status', 'You already applied to this offer.');
        }

        $application->cover_message = $data['message'] ?? null;
        $application->cv_path = $request->file('cv')?->store('cvs');
        $application->save();

        Notifier::send(
            $internship->poster,
            'New application',
            $user->name . ' applied to "' . $internship->title . '".',
            route('applications.show', $application)
        );

        return redirect()->route('applications.show', $application)->with('status', 'Application sent.');
    }

    public function withdraw(Request $request, Application $application)
    {
        abort_unless($application->user_id === $request->user()->id && $application->status === 'pending', 403);

        if ($application->cv_path) {
            Storage::delete($application->cv_path);
        }

        $application->delete();

        return back()->with('status', 'Application withdrawn.');
    }
}

<?php

namespace App\Http\Controllers;

use App\Models\Application;
use App\Models\Course;
use App\Models\CourseQuestion;
use App\Models\Internship;
use App\Models\Lesson;
use App\Models\QuizQuestion;
use App\Models\User;
use App\Support\Notifier;
use App\Support\TeacherDashboardData;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class TeacherController extends Controller
{
    private function applicationRow(Application $a): array
    {
        return [
            'id' => $a->id,
            'student' => $a->student->name,
            'avatar' => $a->student->avatarUrl(),
            'offer' => $a->internship->title,
            'date' => $a->created_at->format('Y-m-d'),
            'status' => $a->status,
            'hasCv' => (bool) $a->cv_path,
        ];
    }

    public function dashboard(Request $request)
    {
        $user = $request->user();

        $courses = $user->courses()->withCount('students')->get();
        $offerIds = $user->internships()->pluck('id');

        $studentCount = DB::table('enrollments')
            ->whereIn('course_id', $courses->pluck('id'))
            ->distinct()->count('user_id');

        $pending = Application::whereIn('internship_id', $offerIds)
            ->where('status', 'pending')
            ->with(['student:id,name,avatar_path', 'internship:id,title'])->latest()->get();

        return Inertia::render('Teacher/Dashboard', [
            'stats' => [
                'courses' => $courses->count(),
                'students' => $studentCount,
                'offers' => $offerIds->count(),
                'pending' => $pending->count(),
            ],
            'pending' => $pending->map(fn ($a) => $this->applicationRow($a))->values(),
            ...TeacherDashboardData::extras($user),
        ]);
    }

    /* ---------- Courses ---------- */

    public function courses(Request $request)
    {
        $courses = $request->user()->courses()
            ->withCount(['students', 'reviews'])->withAvg('reviews', 'rating')
            ->latest()->get()->map(fn ($c) => [
                'id' => $c->id,
                'title' => $c->title,
                'category' => $c->category,
                'level' => $c->level,
                'lessons' => $c->lessons,
                'status' => $c->status,
                'students' => $c->students_count,
                'rating' => $c->reviews_avg_rating ? round((float) $c->reviews_avg_rating, 1) : null,
                'reviews' => $c->reviews_count,
                'cover' => $c->coverUrl(),
            ])->values();

        return Inertia::render('Teacher/Courses', [
            'courses' => $courses,
            'categories' => Course::CATEGORIES,
            'levels' => Course::LEVELS,
        ]);
    }

    public function storeCourse(Request $request)
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:150'],
            'category' => ['required', Rule::in(Course::CATEGORIES)],
            'level' => ['required', Rule::in(Course::LEVELS)],
            'description' => ['required', 'string', 'max:2000'],
            'cover' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:3072'], // 3 MB
        ]);

        $user = $request->user();

        $course = $user->courses()->create(collect($data)->except('cover')->all() + ['status' => 'pending', 'lessons' => 0]);

        if ($request->hasFile('cover')) {
            $course->cover_path = $request->file('cover')->store('covers');
            $course->save();
        }

        Notifier::send(
            User::where('role', 'admin')->get(),
            'Course waiting for review',
            $user->name . ' submitted "' . $course->title . '".',
            route('admin.moderation')
        );

        return redirect()->route('teacher.lessons', $course)
            ->with('status', 'Course created. Add its lessons below, then an admin will review it.');
    }

    private function ownCourse(Request $request, Course $course): void
    {
        abort_unless($course->teacher_id === $request->user()->id, 403);
    }

    public function destroyCourse(Request $request, Course $course)
    {
        $this->ownCourse($request, $course);

        Storage::delete($course->lessonItems()->whereNotNull('pdf_path')->pluck('pdf_path')->all());

        if ($course->cover_path) {
            Storage::delete($course->cover_path);
        }

        $course->delete();

        return back()->with('status', 'Course deleted.');
    }

    public function updateCover(Request $request, Course $course)
    {
        $this->ownCourse($request, $course);

        $request->validate([
            'cover' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:3072'],
        ]);

        if ($course->cover_path) {
            Storage::delete($course->cover_path);
        }

        $course->cover_path = $request->file('cover')->store('covers');
        $course->save();

        return back()->with('status', 'Cover image updated.');
    }

    public function destroyCover(Request $request, Course $course)
    {
        $this->ownCourse($request, $course);

        if ($course->cover_path) {
            Storage::delete($course->cover_path);
            $course->cover_path = null;
            $course->save();
        }

        return back()->with('status', 'Cover image removed.');
    }

    /* ---------- Lessons ---------- */

    public function lessons(Request $request, Course $course)
    {
        $this->ownCourse($request, $course);

        return Inertia::render('Teacher/Lessons', [
            'course' => ['id' => $course->id, 'title' => $course->title, 'status' => $course->status],
            'lessons' => $course->lessonItems()->with('quiz.questions')->orderBy('position')->get()->map(fn ($l) => [
                'id' => $l->id,
                'title' => $l->title,
                'hasText' => (bool) $l->content,
                'hasVideo' => (bool) $l->video_url,
                'hasPdf' => (bool) $l->pdf_path,
                'quizQuestions' => $l->quiz ? $l->quiz->questions->count() : 0,
            ])->values(),
        ]);
    }

    public function storeLesson(Request $request, Course $course)
    {
        $this->ownCourse($request, $course);

        $data = $request->validate([
            'title' => ['required', 'string', 'max:150'],
            'content' => ['nullable', 'string', 'max:20000'],
            'video_url' => ['nullable', 'url:http,https', 'max:300'],
            'pdf' => ['nullable', 'file', 'mimes:pdf', 'max:10240'], // 10 MB
        ]);

        $course->lessonItems()->create([
            'title' => $data['title'],
            'content' => $data['content'] ?? null,
            'video_url' => $data['video_url'] ?? null,
            'pdf_path' => $request->file('pdf')?->store('lessons'),
            'position' => ($course->lessonItems()->max('position') ?? 0) + 1,
        ]);

        $course->refreshProgress();

        return back()->with('status', 'Lesson added.');
    }

    public function destroyLesson(Request $request, Lesson $lesson)
    {
        $course = $lesson->course;
        $this->ownCourse($request, $course);

        if ($lesson->pdf_path) {
            Storage::delete($lesson->pdf_path);
        }

        $lesson->delete();
        $course->refreshProgress();

        return back()->with('status', 'Lesson deleted.');
    }

    /* ---------- Quizzes ---------- */

    public function quiz(Request $request, Lesson $lesson)
    {
        $this->ownCourse($request, $lesson->course);

        $quiz = $lesson->quiz;

        return Inertia::render('Teacher/Quiz', [
            'course' => ['id' => $lesson->course->id, 'title' => $lesson->course->title],
            'lesson' => ['id' => $lesson->id, 'title' => $lesson->title],
            'passScore' => $quiz?->pass_score ?? 70,
            'questions' => $quiz
                ? $quiz->questions()->orderBy('position')->get()->map(fn ($q) => [
                    'id' => $q->id,
                    'question' => $q->question,
                    'options' => $q->options,
                    'correct' => (int) $q->correct_index,
                    'explanation' => $q->explanation,
                ])->values()
                : [],
        ]);
    }

    public function updateQuiz(Request $request, Lesson $lesson)
    {
        $this->ownCourse($request, $lesson->course);

        $data = $request->validate(['pass_score' => ['required', 'integer', 'between:1,100']]);

        $lesson->quiz()->updateOrCreate([], ['pass_score' => $data['pass_score']]);

        return back()->with('status', 'Passing score saved.');
    }

    public function storeQuestion(Request $request, Lesson $lesson)
    {
        $this->ownCourse($request, $lesson->course);

        $data = $request->validate([
            'question' => ['required', 'string', 'max:500'],
            'options' => ['required', 'array', 'min:2', 'max:6'],
            'options.*' => ['required', 'string', 'max:200'],
            'correct' => ['required', 'integer', 'min:0'],
            'explanation' => ['nullable', 'string', 'max:1000'],
        ]);

        if ($data['correct'] >= count($data['options'])) {
            throw ValidationException::withMessages(['correct' => 'Pick the correct answer.']);
        }

        $quiz = $lesson->quiz()->firstOrCreate([], ['pass_score' => 70]);

        $quiz->questions()->create([
            'question' => $data['question'],
            'options' => array_values($data['options']),
            'correct_index' => $data['correct'],
            'explanation' => $data['explanation'] ?? null,
            'position' => ($quiz->questions()->max('position') ?? 0) + 1,
        ]);

        return back()->with('status', 'Question added.');
    }

    public function destroyQuestion(Request $request, QuizQuestion $question)
    {
        $this->ownCourse($request, $question->quiz->lesson->course);

        $question->delete();

        return back()->with('status', 'Question deleted.');
    }

    /* ---------- Questions from students ---------- */

    public function questions(Request $request)
    {
        $courseIds = $request->user()->courses()->pluck('id');

        $questions = CourseQuestion::whereIn('course_id', $courseIds)
            ->with(['user:id,name,avatar_path', 'course:id,title'])
            ->orderByRaw('CASE WHEN answer IS NULL THEN 0 ELSE 1 END')
            ->latest('id')->get();

        return Inertia::render('Teacher/Questions', [
            'questions' => $questions->map(fn ($q) => [
                'id' => $q->id,
                'course' => $q->course->title,
                'courseId' => $q->course->id,
                'author' => $q->user->name,
                'avatar' => $q->user->avatarUrl(),
                'body' => $q->body,
                'time' => $q->created_at->diffForHumans(),
                'answer' => $q->answer,
                'answeredAt' => $q->answered_at?->diffForHumans(),
            ])->values(),
        ]);
    }

    public function answerQuestion(Request $request, CourseQuestion $question)
    {
        $user = $request->user();
        $question->loadMissing('course', 'user');

        abort_unless($question->course->teacher_id === $user->id, 403);

        $data = $request->validate(['answer' => ['required', 'string', 'max:3000']]);

        $question->update([
            'answer' => $data['answer'],
            'answered_by' => $user->id,
            'answered_at' => now(),
        ]);

        Notifier::send(
            $question->user,
            'Your question was answered',
            $user->name . ' replied in "' . $question->course->title . '": ' . Str::limit($data['answer'], 120),
            route('student.course', $question->course)
        );

        return back()->with('status', 'Answer sent.');
    }

    /* ---------- Internship offers ---------- */

    public function offers(Request $request)
    {
        $offers = $request->user()->internships()->withCount('applications')->latest()->get()->map(fn ($i) => [
            'id' => $i->id,
            'title' => $i->title,
            'company' => $i->company,
            'location' => $i->location,
            'mode' => $i->mode,
            'duration' => $i->duration,
            'status' => $i->status,
            'applicants' => $i->applications_count,
        ])->values();

        return Inertia::render('Teacher/Offers', ['offers' => $offers, 'modes' => Internship::MODES]);
    }

    public function storeOffer(Request $request)
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:150'],
            'company' => ['required', 'string', 'max:150'],
            'location' => ['required', 'string', 'max:150'],
            'mode' => ['required', Rule::in(Internship::MODES)],
            'duration' => ['required', 'string', 'max:50'],
            'skills' => ['nullable', 'string', 'max:300'],
            'description' => ['required', 'string', 'max:2000'],
        ]);

        $data['skills'] = collect(explode(',', $data['skills'] ?? ''))
            ->map(fn ($s) => trim($s))->filter()->values()->all();

        $user = $request->user();
        $offer = $user->internships()->create($data + ['status' => 'pending']);

        Notifier::send(
            User::where('role', 'admin')->get(),
            'Internship offer waiting for review',
            $user->name . ' submitted "' . $offer->title . '".',
            route('admin.moderation')
        );

        return back()->with('status', 'Offer sent for review.');
    }

    public function destroyOffer(Request $request, Internship $internship)
    {
        abort_unless($internship->posted_by === $request->user()->id, 403);

        Storage::delete($internship->applications()->whereNotNull('cv_path')->pluck('cv_path')->all());
        $internship->delete();

        return back()->with('status', 'Offer deleted.');
    }

    /* ---------- Applications received ---------- */

    public function applications(Request $request)
    {
        $offerIds = $request->user()->internships()->pluck('id');

        $applications = Application::whereIn('internship_id', $offerIds)
            ->with(['student:id,name,avatar_path', 'internship:id,title'])->latest()->get();

        return Inertia::render('Teacher/Applications', [
            'applications' => $applications->map(fn ($a) => $this->applicationRow($a))->values(),
        ]);
    }

    public function decide(Request $request, Application $application)
    {
        abort_unless($application->internship->posted_by === $request->user()->id, 403);

        $data = $request->validate(['status' => ['required', Rule::in(['accepted', 'rejected'])]]);

        $application->update($data);

        $accepted = $data['status'] === 'accepted';

        Notifier::send(
            $application->student,
            $accepted ? 'Your application was accepted' : 'Your application was declined',
            'Your application to "' . $application->internship->title . '" was ' . ($accepted ? 'accepted. Congratulations!' : 'declined.'),
            route('applications.show', $application)
        );

        return back()->with('status', 'Application updated.');
    }
}

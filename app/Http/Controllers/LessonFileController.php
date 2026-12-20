<?php

namespace App\Http\Controllers;

use App\Models\Lesson;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class LessonFileController extends Controller
{
    /** PDFs are stored privately; only the course teacher, an admin or an enrolled student can open them. */
    public function pdf(Request $request, Lesson $lesson)
    {
        abort_unless($lesson->pdf_path && Storage::exists($lesson->pdf_path), 404);

        $user = $request->user();
        $course = $lesson->course;

        $allowed = $user->isAdmin()
            || $course->teacher_id === $user->id
            || $user->enrolledCourses()->where('courses.id', $course->id)->exists();

        abort_unless($allowed, 403);

        return Storage::response($lesson->pdf_path, Str::slug($lesson->title) . '.pdf');
    }
}

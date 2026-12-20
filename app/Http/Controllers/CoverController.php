<?php

namespace App\Http\Controllers;

use App\Models\Course;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class CoverController extends Controller
{
    /** Cover images are stored privately and served here (no `storage:link` needed). */
    public function show(Request $request, Course $course)
    {
        $user = $request->user();
        $published = $course->status === 'published';

        abort_unless(
            $published || ($user && ($user->isAdmin() || $course->teacher_id === $user->id)),
            404
        );
        abort_unless($course->cover_path && Storage::exists($course->cover_path), 404);

        return Storage::response($course->cover_path, null, [
            'Cache-Control' => $published ? 'public, max-age=604800' : 'private, max-age=0',
        ]);
    }
}

<?php

use App\Http\Controllers\AdminController;
use App\Http\Controllers\ApplicationController;
use App\Http\Controllers\AssistantController;
use App\Http\Controllers\AvatarController;
use App\Http\Controllers\CoverController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\LessonFileController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\PublicController;
use App\Http\Controllers\StudentController;
use App\Http\Controllers\TeacherController;
use Illuminate\Support\Facades\Route;

/* ---------------- Public website ---------------- */
Route::get('/avatars/{user}', [AvatarController::class, 'show'])->name('avatars.show');
Route::get('/covers/{course}', [CoverController::class, 'show'])->name('covers.show');
Route::get('/', [PublicController::class, 'home'])->name('home');
Route::get('/courses', [PublicController::class, 'courses'])->name('catalog.courses');
Route::get('/courses/{course}', [PublicController::class, 'course'])->name('catalog.course');
Route::get('/internships', [PublicController::class, 'internships'])->name('catalog.internships');
Route::get('/internships/{internship}', [PublicController::class, 'internship'])->name('catalog.internship');

/* ---------------- Signed-in area ---------------- */
Route::middleware('auth')->group(function () {

    // Breeze redirects here after login; we forward to the role's home page.
    Route::get('/dashboard', DashboardController::class)->name('dashboard');

    // Breeze profile pages
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
    Route::post('/profile/avatar', [ProfileController::class, 'updateAvatar'])->name('profile.avatar.update');
    Route::delete('/profile/avatar', [ProfileController::class, 'destroyAvatar'])->name('profile.avatar.destroy');

    // Private files and application conversation (access checked in the controllers)
    Route::middleware('role:student,teacher,admin')->group(function () {
        Route::get('/lessons/{lesson}/pdf', [LessonFileController::class, 'pdf'])->name('lessons.pdf');
        Route::get('/applications/{application}', [ApplicationController::class, 'show'])->name('applications.show');
        Route::post('/applications/{application}/messages', [ApplicationController::class, 'message'])->name('applications.message');
        Route::get('/applications/{application}/cv', [ApplicationController::class, 'cv'])->name('applications.cv');

        // Notifications (bell icon)
        Route::get('/notifications', [NotificationController::class, 'index'])->name('notifications.index');
        Route::get('/notifications/summary', [NotificationController::class, 'summary'])->name('notifications.summary');
        Route::post('/notifications/read-all', [NotificationController::class, 'readAll'])->name('notifications.readAll');
        Route::post('/notifications/{id}/open', [NotificationController::class, 'open'])->name('notifications.open');
    });

    /* ---------------- Student ---------------- */
    Route::middleware('role:student')->prefix('student')->name('student.')->group(function () {
        Route::get('/', [StudentController::class, 'dashboard'])->name('dashboard');
        Route::get('/courses', [StudentController::class, 'courses'])->name('courses');
        Route::post('/courses/{course}/enroll', [StudentController::class, 'enroll'])->name('enroll');
        Route::get('/courses/{course}', [StudentController::class, 'course'])->name('course');
        Route::get('/courses/{course}/lessons/{lesson}', [StudentController::class, 'lesson'])->name('lesson');
        Route::post('/lessons/{lesson}/complete', [StudentController::class, 'toggleLesson'])->name('lesson.complete');
        Route::post('/lessons/{lesson}/quiz', [StudentController::class, 'submitQuiz'])->name('quiz.submit');
        Route::post('/lessons/{lesson}/assistant', [AssistantController::class, 'lesson'])->middleware('throttle:20,1')->name('assistant.lesson');
        Route::post('/internships/{internship}/assistant', [AssistantController::class, 'coverLetter'])->middleware('throttle:10,1')->name('assistant.cover');
        Route::post('/courses/{course}/questions', [StudentController::class, 'ask'])->name('questions.store');
        Route::post('/courses/{course}/review', [StudentController::class, 'review'])->name('review');
        Route::get('/courses/{course}/certificate', [StudentController::class, 'certificate'])->name('certificate');
        Route::get('/applications', [StudentController::class, 'applications'])->name('applications');
        Route::post('/internships/{internship}/apply', [StudentController::class, 'apply'])->name('apply');
        Route::delete('/applications/{application}', [StudentController::class, 'withdraw'])->name('withdraw');
    });

    /* ---------------- Teacher ---------------- */
    Route::middleware('role:teacher')->prefix('teacher')->name('teacher.')->group(function () {
        Route::get('/', [TeacherController::class, 'dashboard'])->name('dashboard');
        Route::get('/courses', [TeacherController::class, 'courses'])->name('courses');
        Route::post('/courses', [TeacherController::class, 'storeCourse'])->name('courses.store');
        Route::delete('/courses/{course}', [TeacherController::class, 'destroyCourse'])->name('courses.destroy');
        Route::get('/courses/{course}/lessons', [TeacherController::class, 'lessons'])->name('lessons');
        Route::post('/courses/{course}/lessons', [TeacherController::class, 'storeLesson'])->name('lessons.store');
        Route::delete('/lessons/{lesson}', [TeacherController::class, 'destroyLesson'])->name('lessons.destroy');
        Route::post('/courses/{course}/cover', [TeacherController::class, 'updateCover'])->name('cover.update');
        Route::delete('/courses/{course}/cover', [TeacherController::class, 'destroyCover'])->name('cover.destroy');
        Route::get('/lessons/{lesson}/quiz', [TeacherController::class, 'quiz'])->name('quiz');
        Route::patch('/lessons/{lesson}/quiz', [TeacherController::class, 'updateQuiz'])->name('quiz.update');
        Route::post('/lessons/{lesson}/quiz/questions', [TeacherController::class, 'storeQuestion'])->name('quiz.questions.store');
        Route::delete('/quiz-questions/{question}', [TeacherController::class, 'destroyQuestion'])->name('quiz.questions.destroy');
        Route::get('/questions', [TeacherController::class, 'questions'])->name('questions');
        Route::patch('/questions/{question}', [TeacherController::class, 'answerQuestion'])->name('questions.answer');
        Route::get('/offers', [TeacherController::class, 'offers'])->name('offers');
        Route::post('/offers', [TeacherController::class, 'storeOffer'])->name('offers.store');
        Route::delete('/offers/{internship}', [TeacherController::class, 'destroyOffer'])->name('offers.destroy');
        Route::get('/applications', [TeacherController::class, 'applications'])->name('applications');
        Route::patch('/applications/{application}', [TeacherController::class, 'decide'])->name('applications.decide');
    });

    /* ---------------- Admin ---------------- */
    Route::middleware('role:admin')->prefix('admin')->name('admin.')->group(function () {
        Route::get('/', [AdminController::class, 'dashboard'])->name('dashboard');
        Route::get('/users', [AdminController::class, 'users'])->name('users');
        Route::post('/users', [AdminController::class, 'storeUser'])->name('users.store');
        Route::patch('/users/{user}/toggle', [AdminController::class, 'toggleUser'])->name('users.toggle');
        Route::delete('/users/{user}', [AdminController::class, 'destroyUser'])->name('users.destroy');
        Route::get('/moderation', [AdminController::class, 'moderation'])->name('moderation');
        Route::patch('/courses/{course}/review', [AdminController::class, 'reviewCourse'])->name('courses.review');
        Route::patch('/internships/{internship}/review', [AdminController::class, 'reviewInternship'])->name('internships.review');
    });
});

require __DIR__ . '/auth.php';

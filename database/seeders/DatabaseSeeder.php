<?php

namespace Database\Seeders;

use App\Models\Application;
use App\Models\User;
use App\Support\Notifier;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Demo accounts: the password is "password" for all of them (change before any real use).
        User::create(['name' => 'Maya Laurent', 'email' => 'admin@atrium.test', 'password' => 'password', 'role' => 'admin']);
        $daniel = User::create(['name' => 'Daniel Hart', 'email' => 'daniel@atrium.test', 'password' => 'password', 'role' => 'teacher']);
        $sofia = User::create(['name' => 'Sofia Reyes', 'email' => 'sofia@atrium.test', 'password' => 'password', 'role' => 'teacher']);
        $lina = User::create(['name' => 'Lina Moreau', 'email' => 'lina@atrium.test', 'password' => 'password', 'role' => 'student']);
        $yanis = User::create(['name' => 'Yanis Amari', 'email' => 'yanis@atrium.test', 'password' => 'password', 'role' => 'student']);
        $chloe = User::create(['name' => 'Chloé Dubois', 'email' => 'chloe@atrium.test', 'password' => 'password', 'role' => 'student']);

        $courses = [
            [$daniel, 'Modern Web Development', 'Tech', 'Intermediate', 'published', 'HTML, CSS, JavaScript and component thinking, built around real projects.'],
            [$sofia, 'Data Analysis with Python', 'Data', 'Beginner', 'published', 'Clean, explore and present data with pandas and clear charts.'],
            [$sofia, 'UX Design Foundations', 'Design', 'Beginner', 'published', 'Research, flows and wireframes: design products people can actually use.'],
            [$daniel, 'Project Management Essentials', 'Business', 'Beginner', 'published', 'Plan, estimate and deliver work with agile and classic methods.'],
            [$daniel, 'Machine Learning in Practice', 'Data', 'Advanced', 'published', 'From features to deployment: models that survive contact with real data.'],
            [$sofia, 'Cybersecurity Fundamentals', 'Tech', 'Beginner', 'pending', 'Threat models, secure habits and the basics of defending a small system.'],
        ];

        $lessonTitles = ['Introduction and goals', 'Core concepts', 'Hands-on exercise', 'Common mistakes', 'Project walkthrough', 'Wrap-up and next steps'];

        $c = [];
        foreach ($courses as $i => [$teacher, $title, $cat, $level, $status, $desc]) {
            $c[$i] = $teacher->courses()->create([
                'title' => $title, 'category' => $cat, 'level' => $level,
                'lessons' => 0, 'status' => $status, 'description' => $desc,
            ]);

            foreach ($lessonTitles as $n => $lessonTitle) {
                $c[$i]->lessonItems()->create([
                    'title' => $lessonTitle,
                    'position' => $n + 1,
                    'content' => "{$lessonTitle} in \"{$title}\".\n\nThis is sample lesson text. Replace it with your own content, add a video link or attach a PDF from the teacher's Lessons page.",
                ]);
            }
            $c[$i]->refreshProgress();
        }

        $ids = fn ($course, int $n) => $course->lessonItems()->orderBy('position')->take($n)->pluck('id')->all();

        // Enrollments, then completed lessons (progress and completion date are recalculated from them)
        $lina->enrolledCourses()->attach([$c[0]->id, $c[2]->id]);
        $yanis->enrolledCourses()->attach([$c[0]->id, $c[1]->id]);
        $chloe->enrolledCourses()->attach([$c[1]->id, $c[3]->id]);

        $lina->completedLessons()->attach(array_merge($ids($c[0], 4), $ids($c[2], 2)));
        $yanis->completedLessons()->attach(array_merge($ids($c[0], 5), $ids($c[1], 2)));
        $chloe->completedLessons()->attach(array_merge($ids($c[1], 1), $ids($c[3], 6)));

        foreach ([$c[0], $c[1], $c[2], $c[3]] as $course) {
            $course->refreshProgress();
        }

        // Reviews
        $c[0]->reviews()->create(['user_id' => $yanis->id, 'rating' => 5, 'comment' => 'Clear lessons and a great project to follow.']);
        $c[0]->reviews()->create(['user_id' => $lina->id, 'rating' => 4, 'comment' => 'Very practical. I would love a few more exercises.']);
        $c[1]->reviews()->create(['user_id' => $yanis->id, 'rating' => 4, 'comment' => 'Good pace for beginners.']);
        $c[3]->reviews()->create(['user_id' => $chloe->id, 'rating' => 5, 'comment' => 'Short, useful and well organised.']);

        // Internship offers
        $offers = [
            [$daniel, 'Frontend Developer Intern', 'Northwind Studio', 'Remote', 'Remote', '3 months', ['JavaScript', 'CSS', 'Git'], 'open', 'Build interface components for a design-led product team and ship weekly.'],
            [$sofia, 'Data Analyst Intern', 'Helix Analytics', 'Paris', 'Hybrid', '6 months', ['Python', 'SQL', 'Statistics'], 'open', 'Support the analytics team with dashboards, data cleaning and reporting.'],
            [$sofia, 'UX Research Intern', 'Lumen Labs', 'Remote', 'Remote', '4 months', ['Interviews', 'Figma'], 'open', 'Plan and run user interviews, then turn findings into clear recommendations.'],
            [$daniel, 'Marketing Intern', 'Orbit Media', 'Lyon', 'On-site', '3 months', ['Copywriting', 'Analytics'], 'open', 'Help run campaigns across email and social, and report on what worked.'],
            [$daniel, 'Cloud Support Intern', 'Skyline Systems', 'Lille', 'Hybrid', '5 months', ['Linux', 'Networking'], 'pending', 'Assist the support team with tickets, monitoring and documentation.'],
        ];
        $o = [];
        foreach ($offers as $i => [$poster, $title, $company, $loc, $mode, $dur, $skills, $status, $desc]) {
            $o[$i] = $poster->internships()->create([
                'title' => $title, 'company' => $company, 'location' => $loc, 'mode' => $mode,
                'duration' => $dur, 'skills' => $skills, 'status' => $status, 'description' => $desc,
            ]);
        }

        // Applications with a cover message and a short conversation
        $a1 = Application::create([
            'internship_id' => $o[0]->id, 'user_id' => $lina->id, 'status' => 'pending',
            'cover_message' => 'Hello, I am following the Modern Web Development course and I would love to join your team for the summer.',
        ]);
        $a1->messages()->create(['user_id' => $daniel->id, 'body' => 'Thanks Lina! Could you share a link to a project you built?']);
        $a1->messages()->create(['user_id' => $lina->id, 'body' => 'Of course, I will send my portfolio link this evening.']);

        Application::create([
            'internship_id' => $o[1]->id, 'user_id' => $yanis->id, 'status' => 'accepted',
            'cover_message' => 'I enjoy working with data and I am halfway through the Python course.',
        ]);
        Application::create([
            'internship_id' => $o[2]->id, 'user_id' => $chloe->id, 'status' => 'pending',
            'cover_message' => 'I am interested in user research and would like to learn from your team.',
        ]);

        // Demo quiz on the first lesson of "Modern Web Development"
        $first = $c[0]->lessonItems()->orderBy('position')->first();
        $quiz = $first->quiz()->create(['pass_score' => 70]);
        $demo = [
            ['Which language adds behavior to a web page?', ['HTML', 'CSS', 'JavaScript', 'SQL'], 2, 'JavaScript runs in the browser and makes pages interactive.'],
            ['Which tag creates a link?', ['<a>', '<p>', '<div>', '<img>'], 0, 'The anchor tag <a> with an href attribute creates a link.'],
            ['What does CSS control?', ['The database', 'The look of the page', 'The server', 'The URL'], 1, 'CSS describes colors, spacing and layout.'],
        ];
        foreach ($demo as $n => [$question, $options, $correct, $why]) {
            $quiz->questions()->create(['question' => $question, 'options' => $options, 'correct_index' => $correct, 'explanation' => $why, 'position' => $n + 1]);
        }

        // Demo "ask the teacher" questions (one answered, one waiting)
        $answered = $c[0]->questions()->create(['user_id' => $lina->id, 'body' => 'Do I need to install anything before lesson 3?']);
        $answered->update(['answer' => 'Only a code editor. VS Code is a good choice, and everything else runs in the browser.', 'answered_by' => $daniel->id, 'answered_at' => now()]);
        $c[0]->questions()->create(['user_id' => $yanis->id, 'body' => 'Can we use a framework like React in the final project?']);

        // Demo notifications
        Notifier::send($daniel, 'New question on ' . $c[0]->title, $yanis->name . ' asked: Can we use a framework like React in the final project?', route('teacher.questions'));
        Notifier::send($lina, 'Your question was answered', $daniel->name . ' replied in "' . $c[0]->title . '".', route('student.course', $c[0]));
    }
}

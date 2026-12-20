<?php

namespace App\Support;

use App\Models\User;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class StudentDashboardData
{
    /** Extra props for the student dashboard: last 7 days of lessons + day streak. */
    public static function extras(User $student): array
    {
        $dates = DB::table('lesson_completions')
            ->where('user_id', $student->id)
            ->where('created_at', '>=', Carbon::today()->subDays(60))
            ->pluck('created_at')
            ->map(fn ($d) => Carbon::parse($d)->toDateString());

        $perDay = $dates->countBy();

        $days = [];
        for ($i = 6; $i >= 0; $i--) {
            $d = Carbon::today()->subDays($i);
            $days[] = ['label' => $d->format('D'), 'count' => (int) ($perDay[$d->toDateString()] ?? 0)];
        }

        // Streak: consecutive days with a lesson, ending today (or yesterday if nothing yet today).
        $cursor = Carbon::today();
        if (! isset($perDay[$cursor->toDateString()])) {
            $cursor = $cursor->subDay();
        }
        $streak = 0;
        while (isset($perDay[$cursor->toDateString()])) {
            $streak++;
            $cursor = $cursor->subDay();
        }

        return ['activity' => ['days' => $days, 'streak' => $streak]];
    }
}

<?php

namespace App\Support;

use App\Models\User;
use App\Notifications\Notice;
use Illuminate\Database\Eloquent\Model;
use Throwable;

class Notifier
{
    /** Send a notice to one user or a list of users. A failure (for example a mail server problem) never breaks the page. */
    public static function send($users, string $title, string $body, string $url): void
    {
        $list = collect($users instanceof Model ? [$users] : $users)->filter()->unique('id');

        foreach ($list as $user) {
            try {
                $user->notify(new Notice($title, $body, $url));
            } catch (Throwable $e) {
                report($e);
            }
        }
    }

    /** Data for the bell icon (also shared with every page by HandleInertiaRequests). */
    public static function summary(User $user): array
    {
        return [
            'unread' => $user->unreadNotifications()->count(),
            'items' => $user->notifications()->latest()->take(6)->get()->map(fn ($n) => [
                'id' => $n->id,
                'title' => $n->data['title'] ?? '',
                'body' => $n->data['body'] ?? '',
                'read' => $n->read_at !== null,
                'time' => $n->created_at->diffForHumans(),
            ])->values()->all(),
        ];
    }
}

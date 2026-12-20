<?php

namespace App\Http\Controllers;

use App\Support\Notifier;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;

class NotificationController extends Controller
{
    public function index(Request $request)
    {
        $items = $request->user()->notifications()->latest()->take(50)->get()->map(fn ($n) => [
            'id' => $n->id,
            'title' => $n->data['title'] ?? '',
            'body' => $n->data['body'] ?? '',
            'read' => $n->read_at !== null,
            'time' => $n->created_at->diffForHumans(),
        ])->values();

        return Inertia::render('Notifications/Index', ['items' => $items]);
    }

    /** JSON used by the bell icon to refresh itself without reloading the page. */
    public function summary(Request $request)
    {
        return response()->json(Notifier::summary($request->user()));
    }

    /** Marks one notification as read, then goes to the page it points to. */
    public function open(Request $request, string $id)
    {
        $notification = $request->user()->notifications()->findOrFail($id);
        $notification->markAsRead();

        $url = $notification->data['url'] ?? route('dashboard');

        return redirect(Str::startsWith($url, url('/')) ? $url : route('dashboard'));
    }

    public function readAll(Request $request)
    {
        $request->user()->unreadNotifications->markAsRead();

        return back();
    }
}

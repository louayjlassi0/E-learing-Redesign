<?php

namespace App\Http\Middleware;

use App\Services\Assistant;
use App\Support\Notifier;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /** Data available in every React page through usePage().props */
    public function share(Request $request): array
    {
        $user = $request->user();

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role,
                    'avatar' => $user->avatarUrl(),
                ] : null,
            ],
            'notifications' => fn () => $user ? Notifier::summary($user) : null,
            'assistantReady' => Assistant::ready(),
            'flash' => [
                'status' => fn () => $request->session()->get('status'),
            ],
        ];
    }
}

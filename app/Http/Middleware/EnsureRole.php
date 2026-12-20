<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

/**
 * Usage in routes: ->middleware('role:teacher')  or  ->middleware('role:teacher,admin')
 * Also signs out suspended accounts.
 */
class EnsureRole
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();

        if ($user->status !== 'active') {
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return redirect()->route('login')
                ->withErrors(['email' => 'This account is suspended. Contact an administrator.']);
        }

        abort_unless(in_array($user->role, $roles, true), 403);

        return $next($request);
    }
}

<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class DashboardController extends Controller
{
    /** Breeze redirects here after login: send each role to its own home. */
    public function __invoke(Request $request)
    {
        return redirect()->route($request->user()->role . '.dashboard');
    }
}

<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserIsMerchant
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();
        if (! $user || ! $user->isMerchant()) {
            return response()->json(['message' => 'Accès réservé aux commerçants.'], 403);
        }

        return $next($request);
    }
}

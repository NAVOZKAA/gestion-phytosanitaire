<?php

use Illuminate\Database\QueryException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;
use Illuminate\Auth\AuthenticationException;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        //
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );

        // Ne jamais exposer les erreurs SQL, requêtes ou traces internes dans les réponses API
        $exceptions->render(function (QueryException|PDOException $e, Request $request) {
            if ($request->is('api/*') || $request->expectsJson()) {
                Log::error('Database error on API request', [
                    'url' => $request->fullUrl(),
                    'error' => $e->getMessage(),
                ]);

                return response()->json([
                    'message' => 'Le service est temporairement indisponible. Veuillez réessayer dans un instant.',
                ], 503);
            }
        });

        $exceptions->render(function (\Throwable $e, Request $request) {
            if ($request->is('api/*') || $request->expectsJson()) {
                if ($e instanceof ValidationException || $e instanceof AuthenticationException) {
                    return null;
                }
                if ($e instanceof HttpExceptionInterface && $e->getStatusCode() < 500) {
                    return null;
                }

                Log::error('Unhandled API server error', [
                    'url' => $request->fullUrl(),
                    'exception' => $e::class,
                    'error' => $e->getMessage(),
                ]);

                return response()->json([
                    'message' => 'Une erreur interne est survenue. Veuillez réessayer ultérieurement.',
                ], 500);
            }
        });
    })->create();

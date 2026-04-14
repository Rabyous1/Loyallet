<?php

use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\Merchant\CardController;
use App\Http\Controllers\Api\V1\Merchant\DashboardController;
use App\Http\Controllers\Api\V1\Merchant\ProgramController;
use App\Http\Controllers\Api\V1\PublicJoinController;
use App\Http\Controllers\Api\V1\WalletController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->middleware('throttle:120,1')->group(function () {
    Route::post('/auth/register/merchant', [AuthController::class, 'registerMerchant'])
        ->middleware('throttle:10,1');
    Route::post('/auth/login', [AuthController::class, 'login'])
        ->middleware('throttle:20,1');

    Route::get('/join/{slug}', [PublicJoinController::class, 'show']);
    Route::post('/join/{slug}/enroll', [PublicJoinController::class, 'enroll']);

    Route::get('/wallet/apple/{publicId}/manifest', [WalletController::class, 'appleManifest']);
    Route::get('/wallet/google/{publicId}/link', [WalletController::class, 'googleLink']);

    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/auth/logout', [AuthController::class, 'logout']);
        Route::get('/auth/me', [AuthController::class, 'me']);

        Route::middleware('merchant')->prefix('merchant')->group(function () {
            Route::get('/dashboard', DashboardController::class);
            Route::get('/programs', [ProgramController::class, 'index']);
            Route::get('/programs/{id}', [ProgramController::class, 'show'])->whereNumber('id');
            Route::patch('/programs/{id}', [ProgramController::class, 'update'])->whereNumber('id');
            Route::get('/programs/{id}/qr', [ProgramController::class, 'qr'])->whereNumber('id');
            Route::get('/cards', [CardController::class, 'index']);
            Route::get('/cards/by-public/{publicId}', [CardController::class, 'showByPublicId']);
            Route::post('/cards/scan', [CardController::class, 'scan']);
        });
    });
});

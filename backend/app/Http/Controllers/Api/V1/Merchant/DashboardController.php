<?php

namespace App\Http\Controllers\Api\V1\Merchant;

use App\Http\Controllers\Controller;
use App\Models\LoyaltyCard;
use App\Models\LoyaltyTransaction;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $merchant = $request->user()->merchant;
        if (! $merchant) {
            return response()->json(['message' => 'Profil commerçant introuvable.'], 404);
        }

        $programIds = $merchant->loyaltyPrograms()->pluck('id');

        $activeClients = LoyaltyCard::query()->whereIn('loyalty_program_id', $programIds)->count();

        $pointsIssued = (int) LoyaltyTransaction::query()
            ->whereIn('type', ['add_points', 'add_stamp'])
            ->whereHas('loyaltyCard', fn ($q) => $q->whereIn('loyalty_program_id', $programIds))
            ->where('amount', '>', 0)
            ->sum('amount');

        $visitsThisMonth = LoyaltyTransaction::query()
            ->whereIn('type', ['add_points', 'add_stamp'])
            ->whereHas('loyaltyCard', fn ($q) => $q->whereIn('loyalty_program_id', $programIds))
            ->where('created_at', '>=', now()->startOfMonth())
            ->count();

        return response()->json([
            'active_clients' => $activeClients,
            'points_or_stamps_issued_total' => $pointsIssued,
            'scans_this_month' => $visitsThisMonth,
        ]);
    }
}

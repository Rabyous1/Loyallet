<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\LoyaltyCard;
use Illuminate\Http\JsonResponse;

class WalletController extends Controller
{
    public function appleManifest(string $publicId): JsonResponse
    {
        $card = LoyaltyCard::query()
            ->where('public_id', $publicId)
            ->with(['loyaltyProgram.merchant', 'user'])
            ->firstOrFail();

        $program = $card->loyaltyProgram;
        $merchant = $program->merchant;

        return response()->json([
            'format' => 'apple_wallet_pass',
            'status' => 'mock',
            'note' => 'Remplacez par la génération PassKit (.pkpass) signée en production.',
            'pass' => [
                'organizationName' => $merchant->business_name,
                'description' => $program->name,
                'foregroundColor' => $program->primary_color,
                'backgroundColor' => $program->secondary_color,
                'loyalty' => [
                    'balance' => $program->type === 'points' ? $card->points : $card->stamps,
                    'currency' => $program->type === 'points' ? 'PTS' : 'STAMP',
                ],
                'customer' => [
                    'name' => $card->user->name,
                ],
                'barcode' => [
                    'format' => 'PKBarcodeFormatQR',
                    'message' => $card->public_id,
                ],
            ],
        ]);
    }

    public function googleLink(string $publicId): JsonResponse
    {
        $card = LoyaltyCard::query()
            ->where('public_id', $publicId)
            ->with(['loyaltyProgram.merchant'])
            ->firstOrFail();

        return response()->json([
            'format' => 'google_wallet_loyalty_object',
            'status' => 'mock',
            'note' => 'En production : JWT Google Wallet API + objet Loyalty.',
            'save_url' => 'https://pay.google.com/gp/v/save/mock-placeholder',
            'object_id' => 'loyallet.'.$card->public_id,
            'issuer' => $card->loyaltyProgram->merchant->business_name,
        ]);
    }
}

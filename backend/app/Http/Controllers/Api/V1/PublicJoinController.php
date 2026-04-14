<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\Public\EnrollRequest;
use App\Models\LoyaltyCard;
use App\Models\Merchant;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class PublicJoinController extends Controller
{
    public function show(string $slug): JsonResponse
    {
        $merchant = Merchant::query()
            ->where('join_slug', $slug)
            ->with(['loyaltyPrograms' => function ($q) {
                $q->where('is_active', true)->orderBy('id');
            }])
            ->firstOrFail();

        $program = $merchant->loyaltyPrograms->first();
        if (! $program) {
            return response()->json(['message' => 'Aucun programme actif.'], 404);
        }

        return response()->json([
            'merchant' => [
                'business_name' => $merchant->business_name,
                'join_slug' => $merchant->join_slug,
            ],
            'program' => $this->programPayload($program),
        ]);
    }

    public function enroll(string $slug, EnrollRequest $request): JsonResponse
    {
        $merchant = Merchant::query()->where('join_slug', $slug)->firstOrFail();
        $program = $merchant->loyaltyPrograms()
            ->where('is_active', true)
            ->orderBy('id')
            ->firstOrFail();

        $data = $request->validated();
        $email = $data['email'];

        $existing = User::query()->where('email', $email)->first();
        if ($existing && $existing->isMerchant()) {
            return response()->json(['message' => 'Cet email est réservé à un compte commerçant.'], 422);
        }

        $user = User::query()->firstOrCreate(
            ['email' => $email],
            [
                'name' => trim($data['first_name'].' '.$data['last_name']),
                'first_name' => $data['first_name'],
                'last_name' => $data['last_name'],
                'phone' => $data['phone'],
                'password' => Hash::make(Str::password(40)),
                'role' => User::ROLE_CUSTOMER,
            ]
        );

        if (! $user->wasRecentlyCreated) {
            $user->fill([
                'first_name' => $data['first_name'],
                'last_name' => $data['last_name'],
                'phone' => $data['phone'],
                'name' => trim($data['first_name'].' '.$data['last_name']),
            ]);
            $user->save();
        }

        $card = LoyaltyCard::query()->firstOrCreate(
            [
                'loyalty_program_id' => $program->id,
                'user_id' => $user->id,
            ],
            []
        );

        $base = rtrim(config('app.frontend_url', config('app.url')), '/');

        return response()->json([
            'card' => $this->cardPayload($card->fresh(['loyaltyProgram.merchant', 'user'])),
            'join_url' => $base.'/join/'.$merchant->join_slug,
            'wallet' => [
                'apple_pass_mock' => url("/api/v1/wallet/apple/{$card->public_id}/manifest"),
                'google_save_mock' => url("/api/v1/wallet/google/{$card->public_id}/link"),
            ],
        ], $card->wasRecentlyCreated ? 201 : 200);
    }

    /**
     * @return array<string, mixed>
     */
    private function programPayload($program): array
    {
        return [
            'id' => $program->id,
            'name' => $program->name,
            'type' => $program->type,
            'primary_color' => $program->primary_color,
            'secondary_color' => $program->secondary_color,
            'reward_title' => $program->reward_title,
            'stamps_required' => $program->stamps_required,
            'reward_cost_points' => $program->reward_cost_points,
            'points_per_visit' => $program->points_per_visit,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function cardPayload(LoyaltyCard $card): array
    {
        $card->loadMissing(['loyaltyProgram.merchant', 'user']);

        return [
            'public_id' => $card->public_id,
            'points' => $card->points,
            'stamps' => $card->stamps,
            'visits_count' => $card->visits_count,
            'program' => $this->programPayload($card->loyaltyProgram),
            'merchant' => [
                'business_name' => $card->loyaltyProgram->merchant->business_name,
            ],
            'holder' => [
                'first_name' => $card->user->first_name,
                'last_name' => $card->user->last_name,
                'email' => $card->user->email,
                'phone' => $card->user->phone,
            ],
        ];
    }
}

<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\Auth\LoginRequest;
use App\Http\Requests\Api\V1\Auth\RegisterMerchantRequest;
use App\Models\LoyaltyProgram;
use App\Models\Merchant;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class AuthController extends Controller
{
    public function registerMerchant(RegisterMerchantRequest $request): JsonResponse
    {
        $payload = DB::transaction(function () use ($request) {
            $user = User::query()->create([
                'name' => $request->validated('name'),
                'email' => $request->validated('email'),
                'password' => $request->validated('password'),
                'role' => User::ROLE_MERCHANT,
            ]);

            $merchant = Merchant::query()->create([
                'user_id' => $user->id,
                'business_name' => $request->validated('business_name'),
                'plan' => 'pro',
                'join_slug' => $this->uniqueJoinSlug(),
            ]);

            $program = LoyaltyProgram::query()->create([
                'merchant_id' => $merchant->id,
                'name' => 'Fidélité',
                'type' => 'points',
                'primary_color' => '#C9A84C',
                'secondary_color' => '#8B6914',
                'reward_title' => 'Récompense fidélité',
                'stamps_required' => 10,
                'reward_cost_points' => 500,
                'points_per_visit' => 50,
                'is_active' => true,
            ]);

            return compact('user', 'merchant', 'program');
        });

        /** @var User $user */
        $user = $payload['user'];
        $token = $user->createToken('merchant-api')->plainTextToken;

        return response()->json([
            'token' => $token,
            'token_type' => 'Bearer',
            'user' => $this->userResponse($user),
        ], 201);
    }

    public function login(LoginRequest $request): JsonResponse
    {
        $credentials = $request->validated();

        if (! Auth::attempt(['email' => $credentials['email'], 'password' => $credentials['password']])) {
            return response()->json(['message' => 'Identifiants invalides.'], 422);
        }

        /** @var User $user */
        $user = Auth::user();
        $user->tokens()->delete();
        $token = $user->createToken('api')->plainTextToken;

        return response()->json([
            'token' => $token,
            'token_type' => 'Bearer',
            'user' => $this->userResponse($user),
        ]);
    }

    public function logout(): JsonResponse
    {
        $user = request()->user();
        $user?->currentAccessToken()?->delete();

        return response()->json(['message' => 'Déconnecté.']);
    }

    public function me(): JsonResponse
    {
        /** @var User $user */
        $user = request()->user();

        return response()->json($this->userResponse($user));
    }

    /**
     * @return array<string, mixed>
     */
    private function userResponse(User $user): array
    {
        $user->loadMissing('merchant');

        return [
            'id' => $user->id,
            'name' => $user->name,
            'first_name' => $user->first_name,
            'last_name' => $user->last_name,
            'email' => $user->email,
            'phone' => $user->phone,
            'role' => $user->role,
            'merchant' => $user->merchant ? [
                'id' => $user->merchant->id,
                'business_name' => $user->merchant->business_name,
                'plan' => $user->merchant->plan,
                'join_slug' => $user->merchant->join_slug,
            ] : null,
        ];
    }

    private function uniqueJoinSlug(): string
    {
        do {
            $slug = Str::lower(Str::random(10));
        } while (Merchant::query()->where('join_slug', $slug)->exists());

        return $slug;
    }
}

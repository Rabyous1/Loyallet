<?php

namespace Database\Seeders;

use App\Models\LoyaltyCard;
use App\Models\LoyaltyProgram;
use App\Models\Merchant;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class LoyalletDemoSeeder extends Seeder
{
    public function run(): void
    {
        DB::transaction(function () {
            $merchantUser = User::query()->create([
                'name' => 'Propriétaire Café',
                'email' => 'merchant@loyallet.test',
                'password' => 'Password123!',
                'role' => User::ROLE_MERCHANT,
            ]);

            $merchant = Merchant::query()->create([
                'user_id' => $merchantUser->id,
                'business_name' => 'Café Française',
                'plan' => 'pro',
                'join_slug' => 'demo-cafe',
            ]);

            LoyaltyProgram::query()->create([
                'merchant_id' => $merchant->id,
                'name' => 'Fidélité Or',
                'type' => 'points',
                'primary_color' => '#C9A84C',
                'secondary_color' => '#8B6914',
                'reward_title' => 'Café offert',
                'stamps_required' => 10,
                'reward_cost_points' => 500,
                'points_per_visit' => 50,
                'is_active' => true,
            ]);

            $customer = User::query()->create([
                'name' => 'Amira Ben Salah',
                'first_name' => 'Amira',
                'last_name' => 'Ben Salah',
                'email' => 'client@loyallet.test',
                'phone' => '+21655234567',
                'password' => 'Password123!',
                'role' => User::ROLE_CUSTOMER,
            ]);

            $program = $merchant->loyaltyPrograms()->first();
            LoyaltyCard::query()->create([
                'loyalty_program_id' => $program->id,
                'user_id' => $customer->id,
                'public_id' => (string) Str::uuid(),
                'points' => 2840,
                'stamps' => 0,
                'visits_count' => 14,
                'last_visit_at' => now(),
            ]);
        });
    }
}

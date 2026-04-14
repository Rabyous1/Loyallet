<?php

namespace App\Services;

use App\Models\LoyaltyCard;
use App\Models\LoyaltyTransaction;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;

class LoyaltyLedgerService
{
    public function addPoints(LoyaltyCard $card, int $amount, ?User $actor): LoyaltyTransaction
    {
        if ($amount <= 0) {
            throw new InvalidArgumentException('Le montant doit être positif.');
        }

        return DB::transaction(function () use ($card, $amount, $actor) {
            $locked = LoyaltyCard::query()->whereKey($card->id)->lockForUpdate()->firstOrFail();
            $locked->points += $amount;
            $locked->visits_count += 1;
            $locked->last_visit_at = now();
            $locked->save();

            return LoyaltyTransaction::query()->create([
                'loyalty_card_id' => $locked->id,
                'type' => 'add_points',
                'amount' => $amount,
                'meta' => [],
                'actor_user_id' => $actor?->id,
            ]);
        });
    }

    public function addStamp(LoyaltyCard $card, ?User $actor): LoyaltyTransaction
    {
        return DB::transaction(function () use ($card, $actor) {
            $locked = LoyaltyCard::query()->whereKey($card->id)->lockForUpdate()->firstOrFail();
            $locked->stamps += 1;
            $locked->visits_count += 1;
            $locked->last_visit_at = now();
            $locked->save();

            return LoyaltyTransaction::query()->create([
                'loyalty_card_id' => $locked->id,
                'type' => 'add_stamp',
                'amount' => 1,
                'meta' => [],
                'actor_user_id' => $actor?->id,
            ]);
        });
    }

    public function redeem(LoyaltyCard $card, ?User $actor): LoyaltyTransaction
    {
        return DB::transaction(function () use ($card, $actor) {
            $locked = LoyaltyCard::query()->with('loyaltyProgram')->whereKey($card->id)->lockForUpdate()->firstOrFail();
            $program = $locked->loyaltyProgram;

            if ($program->type === 'stamps') {
                $required = $program->stamps_required ?? 10;
                if ($locked->stamps < $required) {
                    throw new InvalidArgumentException('Tampons insuffisants pour la récompense.');
                }
                $locked->stamps -= $required;
                $locked->save();

                return LoyaltyTransaction::query()->create([
                    'loyalty_card_id' => $locked->id,
                    'type' => 'redeem_stamps',
                    'amount' => -$required,
                    'meta' => ['stamps_required' => $required],
                    'actor_user_id' => $actor?->id,
                ]);
            }

            $cost = $program->reward_cost_points ?? 500;
            if ($locked->points < $cost) {
                throw new InvalidArgumentException('Points insuffisants pour la récompense.');
            }
            $locked->points -= $cost;
            $locked->save();

            return LoyaltyTransaction::query()->create([
                'loyalty_card_id' => $locked->id,
                'type' => 'redeem_points',
                'amount' => -$cost,
                'meta' => ['cost' => $cost],
                'actor_user_id' => $actor?->id,
            ]);
        });
    }
}

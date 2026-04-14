<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class LoyaltyCard extends Model
{
    protected $fillable = [
        'loyalty_program_id',
        'user_id',
        'public_id',
        'points',
        'stamps',
        'visits_count',
        'last_visit_at',
    ];

    protected function casts(): array
    {
        return [
            'last_visit_at' => 'datetime',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (LoyaltyCard $card): void {
            if (empty($card->public_id)) {
                $card->public_id = (string) Str::uuid();
            }
        });
    }

    public function loyaltyProgram(): BelongsTo
    {
        return $this->belongsTo(LoyaltyProgram::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function loyaltyTransactions(): HasMany
    {
        return $this->hasMany(LoyaltyTransaction::class);
    }
}

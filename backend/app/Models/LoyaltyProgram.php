<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class LoyaltyProgram extends Model
{
    protected $fillable = [
        'merchant_id',
        'name',
        'type',
        'primary_color',
        'secondary_color',
        'logo_path',
        'reward_title',
        'stamps_required',
        'reward_cost_points',
        'points_per_visit',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
            'stamps_required' => 'integer',
            'reward_cost_points' => 'integer',
            'points_per_visit' => 'integer',
        ];
    }

    public function merchant(): BelongsTo
    {
        return $this->belongsTo(Merchant::class);
    }

    public function loyaltyCards(): HasMany
    {
        return $this->hasMany(LoyaltyCard::class);
    }
}

<?php

namespace App\Http\Requests\Api\V1\Merchant;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateProgramRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'name' => ['sometimes', 'string', 'max:160'],
            'type' => ['sometimes', 'string', Rule::in(['points', 'stamps'])],
            'primary_color' => ['sometimes', 'string', 'max:16', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'secondary_color' => ['sometimes', 'string', 'max:16', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'reward_title' => ['nullable', 'string', 'max:200'],
            'logo_path' => ['nullable', 'string', 'max:2048'],
            'stamps_required' => ['nullable', 'integer', 'min:1', 'max:100'],
            'reward_cost_points' => ['nullable', 'integer', 'min:1', 'max:1000000'],
            'points_per_visit' => ['sometimes', 'integer', 'min:1', 'max:10000'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}

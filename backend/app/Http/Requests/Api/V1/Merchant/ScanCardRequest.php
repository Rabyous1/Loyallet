<?php

namespace App\Http\Requests\Api\V1\Merchant;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ScanCardRequest extends FormRequest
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
            'public_id' => ['required', 'uuid'],
            'action' => ['required', 'string', Rule::in(['add_points', 'add_stamp', 'redeem'])],
            'amount' => ['nullable', 'integer', 'min:1', 'max:10000'],
        ];
    }
}

<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin;

use App\Data\ShippingOfferData;
use App\Enums\Permission;
use App\Models\ShippingOffer;
use Illuminate\Foundation\Http\FormRequest;

final class UpdateShippingOfferRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can(Permission::MarketingManage->value) ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'threshold' => ['required', 'decimal:0,2', 'min:1', 'max:100000'],
            'banner_text' => ['required', 'string', 'max:120', 'regex:/'.preg_quote(ShippingOffer::THRESHOLD_PLACEHOLDER, '/').'/'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'threshold' => 'minimum order',
            'banner_text' => 'banner text',
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'banner_text.regex' => 'Include '.ShippingOffer::THRESHOLD_PLACEHOLDER.' where the minimum order amount goes.',
        ];
    }

    public function toShippingOfferData(): ShippingOfferData
    {
        return ShippingOfferData::from($this->validated());
    }
}

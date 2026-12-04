<?php

declare(strict_types=1);

namespace App\Actions\Marketing;

use App\Data\ShippingOfferData;
use App\Models\ShippingOffer;
use Brick\Money\Money;

final readonly class UpdateShippingOfferAction
{
    public function handle(ShippingOfferData $data): ShippingOffer
    {
        $offer = ShippingOffer::current();

        $offer->fill([
            'threshold_minor' => Money::of($data->threshold, $offer->currency),
            'banner_text' => $data->bannerText,
        ])->save();

        return $offer;
    }
}

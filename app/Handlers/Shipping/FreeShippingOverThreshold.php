<?php

declare(strict_types=1);

namespace App\Handlers\Shipping;

use App\Models\ShippingOffer;
use Brick\Money\Money;
use Illuminate\Support\Collection;
use Shop\Cart\CartLine;
use Shop\Contracts\ShippingCalculator;
use Shop\Shipping\FlatRateShipping;

/**
 * Zero shipping once the subtotal reaches the admin's free-shipping threshold, even when
 * no flat rate is set; otherwise the flat rate decides.
 */
final readonly class FreeShippingOverThreshold implements ShippingCalculator
{
    public function __construct(private FlatRateShipping $flatRate) {}

    public function quote(Collection $lines): ?Money
    {
        $subtotal = $lines->reduce(
            fn (?Money $sum, CartLine $line): Money => $sum === null ? $line->total() : $sum->plus($line->total()),
        );

        if ($subtotal !== null && ShippingOffer::current()->shipsFree($subtotal)) {
            return Money::zero($subtotal->getCurrency());
        }

        return $this->flatRate->quote($lines);
    }
}

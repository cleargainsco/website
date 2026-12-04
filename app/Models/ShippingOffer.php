<?php

declare(strict_types=1);

namespace App\Models;

use Brick\Money\Money;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Model;
use Shop\Casts\MoneyCast;

/**
 * Free shipping on orders whose subtotal, before any discount, reaches the threshold,
 * and the storefront banner that says so. There is one row.
 *
 * @property int $id
 * @property bool $is_enabled
 * @property string $currency
 * @property Money $threshold_minor
 * @property string $banner_text
 * @property CarbonImmutable|null $created_at
 * @property CarbonImmutable|null $updated_at
 */
final class ShippingOffer extends Model
{
    public const string THRESHOLD_PLACEHOLDER = '{threshold}';

    protected $guarded = [];

    /**
     * The defaults live on the columns, so a new row is re-read to pick them up.
     */
    public static function current(): self
    {
        $offer = self::query()->firstOrCreate();

        return $offer->wasRecentlyCreated ? $offer->refresh() : $offer;
    }

    public function isEnabled(): bool
    {
        return $this->is_enabled;
    }

    public function shipsFree(Money $subtotal): bool
    {
        return $this->is_enabled
            && $subtotal->getCurrency()->is($this->currency)
            && $subtotal->isGreaterThanOrEqualTo($this->threshold_minor);
    }

    protected function casts(): array
    {
        return [
            'is_enabled' => 'boolean',
            'threshold_minor' => MoneyCast::class.':currency',
        ];
    }
}

import { usePage } from '@inertiajs/react';
import { Truck } from 'lucide-react';
import { Fragment } from 'react';
import { formatMoney } from '@/lib/money';
import { cn } from '@/lib/utils';
import type { Money } from '@/types/money';
import type { ShippingOffer } from '@/types/marketing';

export function shippingOfferText(offer: ShippingOffer): string {
    return offer.banner_text.replaceAll(
        '{threshold}',
        formatMoney(offer.threshold),
    );
}

const BANNER_REPEATS = 7;

export function ShippingOfferBanner({
    offer,
    className,
}: {
    offer: ShippingOffer;
    className?: string;
}) {
    const text = shippingOfferText(offer);

    return (
        <div
            className={cn(
                'overflow-hidden bg-deep-ocean py-2 text-sm font-medium text-linen',
                className,
            )}
        >
            <p className="sr-only">{text}</p>
            <div aria-hidden className="flex items-center justify-center">
                {Array.from({ length: BANNER_REPEATS }, (_, index) => (
                    <Fragment key={index}>
                        {index > 0 && (
                            <img
                                src="/images/brand/clear-gains-icon-reversed.svg"
                                alt=""
                                className="h-4 w-auto shrink-0"
                            />
                        )}
                        <span className="shrink-0 px-8 whitespace-nowrap">
                            {text}
                        </span>
                    </Fragment>
                ))}
            </div>
        </div>
    );
}

export function SiteShippingOfferBanner() {
    const { shippingOffer } = usePage().props;

    return shippingOffer ? <ShippingOfferBanner offer={shippingOffer} /> : null;
}

export function FreeShippingProgress({
    subtotal,
    className,
}: {
    subtotal: Money;
    className?: string;
}) {
    const { shippingOffer } = usePage().props;

    if (
        !shippingOffer ||
        shippingOffer.threshold.currency !== subtotal.currency
    ) {
        return null;
    }

    const remaining = shippingOffer.threshold.minor - subtotal.minor;

    return (
        <p
            className={cn(
                'flex items-center gap-2 rounded-2xl bg-mist/40 px-4 py-3 text-sm text-deep-ocean',
                className,
            )}
        >
            <Truck className="size-4 shrink-0" />
            {remaining > 0 ? (
                <span>
                    Add{' '}
                    <strong className="tabular-nums">
                        {formatMoney({
                            minor: remaining,
                            currency: subtotal.currency,
                        })}
                    </strong>{' '}
                    more for free shipping.
                </span>
            ) : (
                <span>Your order ships free.</span>
            )}
        </p>
    );
}

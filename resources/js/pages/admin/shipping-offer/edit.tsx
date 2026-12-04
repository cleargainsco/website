import { Form } from '@inertiajs/react';
import { useState } from 'react';
import ShippingOfferController from '@/actions/App/Http/Controllers/Admin/ShippingOfferController';
import ShippingOfferStatusController from '@/actions/App/Http/Controllers/Admin/ShippingOfferStatusController';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { ShippingOfferBanner } from '@/components/marketing/shipping-offer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { minorUnitsPerMajor } from '@/lib/money';
import { edit } from '@/routes/admin/shipping-offer';
import type { AdminShippingOffer } from '@/types/marketing';

const BANNER_TEXT_MAX = 120;

export default function ShippingOfferEdit({
    offer,
}: {
    offer: AdminShippingOffer;
}) {
    const scale = minorUnitsPerMajor(offer.threshold.currency);
    const [threshold, setThreshold] = useState(
        String(offer.threshold.minor / scale),
    );
    const [bannerText, setBannerText] = useState(offer.banner_text);
    const previewMinor = Math.round(Number(threshold) * scale);

    return (
        <div className="mx-auto w-full max-w-4xl space-y-6 p-4 md:p-6">
            <Heading
                title="Free shipping"
                description="Ship free once an order's subtotal, before any discount code, reaches the minimum. A banner across the top of the storefront announces it, and the cart shows how much more a customer needs to add."
            />

            <Form
                {...ShippingOfferStatusController.update.form()}
                options={{ preserveScroll: true }}
                className="flex flex-wrap items-center justify-between gap-6 rounded-xl border bg-card p-5 shadow-xs"
            >
                {({ processing, submit }) => (
                    <>
                        <div>
                            <p className="font-medium">
                                {offer.is_enabled
                                    ? 'Free shipping is live'
                                    : 'Free shipping is off'}
                            </p>
                            <p className="text-sm text-muted-foreground">
                                {offer.is_enabled
                                    ? 'Orders over the minimum ship free, and every storefront page shows the banner.'
                                    : 'Shipping is charged as usual and the banner is hidden. Orders already placed keep the shipping they were quoted.'}
                            </p>
                        </div>
                        <input
                            type="hidden"
                            name="is_enabled"
                            value={offer.is_enabled ? '0' : '1'}
                        />
                        <Switch
                            checked={offer.is_enabled}
                            onCheckedChange={() => submit()}
                            disabled={processing}
                            aria-label="Offer free shipping"
                            className="h-8 w-14 [&_[data-slot=switch-thumb]]:size-7"
                        />
                    </>
                )}
            </Form>

            <Form
                {...ShippingOfferController.update.form()}
                options={{ preserveScroll: true }}
                noValidate
                className="space-y-6 rounded-xl border bg-card p-6 shadow-xs"
            >
                {({ processing, errors }) => (
                    <>
                        <div className="grid gap-2 sm:max-w-xs">
                            <Label htmlFor="threshold">
                                Minimum order ({offer.threshold.currency})
                            </Label>
                            <Input
                                id="threshold"
                                name="threshold"
                                type="number"
                                min={1}
                                step="0.01"
                                value={threshold}
                                onChange={(event) =>
                                    setThreshold(event.target.value)
                                }
                            />
                            <InputError message={errors.threshold} />
                        </div>

                        <div className="grid gap-2">
                            <div className="flex items-baseline justify-between gap-4">
                                <Label htmlFor="banner_text">Banner text</Label>
                                <span className="text-xs text-muted-foreground tabular-nums">
                                    {bannerText.length}/{BANNER_TEXT_MAX}
                                </span>
                            </div>
                            <Input
                                id="banner_text"
                                name="banner_text"
                                maxLength={BANNER_TEXT_MAX}
                                value={bannerText}
                                onChange={(event) =>
                                    setBannerText(event.target.value)
                                }
                            />
                            <p className="text-xs text-muted-foreground">
                                {'{threshold}'} is replaced with the minimum
                                order, so the banner always matches it.
                            </p>
                            <InputError message={errors.banner_text} />
                        </div>

                        <div className="space-y-2">
                            <h3 className="text-sm font-medium">Preview</h3>
                            <div className="overflow-hidden rounded-lg ring-1 ring-black/5">
                                <ShippingOfferBanner
                                    offer={{
                                        banner_text: bannerText,
                                        threshold: {
                                            minor: Number.isFinite(previewMinor)
                                                ? previewMinor
                                                : 0,
                                            currency: offer.threshold.currency,
                                        },
                                    }}
                                />
                            </div>
                        </div>

                        <Button disabled={processing}>Save</Button>
                    </>
                )}
            </Form>
        </div>
    );
}

ShippingOfferEdit.layout = {
    breadcrumbs: [{ title: 'Free shipping', href: edit() }],
};

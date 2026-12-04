import { parsePhoneNumberFromString } from 'libphonenumber-js/min';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { AddressAutocompleteInput } from '@/components/address-autocomplete-input';
import InputError from '@/components/input-error';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PhoneInput } from '@/components/ui/phone-input';
import { cn } from '@/lib/utils';
import type { CheckoutAddress } from '@/types/shop';

type AddressField = keyof CheckoutAddress;

type Values = Record<AddressField, string>;

/**
 * Orders placed before the phone field took a country were saved as typed, so a saved
 * number is read as a US one when it carries no calling code.
 */
function toE164(phone: string | null): string {
    if (!phone) {
        return '';
    }

    return parsePhoneNumberFromString(phone, 'US')?.number ?? '';
}

function Field({
    name,
    label,
    optional = false,
    wide = false,
    error,
    children,
}: {
    name: AddressField;
    label: string;
    optional?: boolean;
    wide?: boolean;
    error?: string;
    children: ReactNode;
}) {
    return (
        <div className={cn('grid gap-2', wide && 'sm:col-span-2')}>
            <Label htmlFor={name}>
                {label}
                {optional && (
                    <span className="font-normal text-charcoal/50">
                        {' '}
                        (optional)
                    </span>
                )}
            </Label>
            {children}
            <InputError message={error} />
        </div>
    );
}

export function ShippingAddressFields({
    address,
    errors,
}: {
    address: CheckoutAddress;
    errors: Partial<Record<string, string>>;
}) {
    const [values, setValues] = useState<Values>({
        shipping_name: address.shipping_name,
        shipping_phone: toE164(address.shipping_phone),
        shipping_line1: address.shipping_line1 ?? '',
        shipping_line2: address.shipping_line2 ?? '',
        shipping_city: address.shipping_city ?? '',
        shipping_region: address.shipping_region ?? '',
        shipping_postal_code: address.shipping_postal_code ?? '',
        shipping_country: address.shipping_country,
    });

    const set = (name: AddressField, value: string) =>
        setValues((current) => ({ ...current, [name]: value }));

    const textInput = (name: AddressField, autoComplete: string) => (
        <Input
            id={name}
            name={name}
            value={values[name]}
            onChange={(event) => set(name, event.target.value)}
            autoComplete={autoComplete}
            aria-invalid={errors[name] !== undefined}
        />
    );

    return (
        <>
            <Field
                name="shipping_name"
                label="Full name"
                wide
                error={errors.shipping_name}
            >
                {textInput('shipping_name', 'name')}
            </Field>
            <Field
                name="shipping_line1"
                label="Address"
                wide
                error={errors.shipping_line1}
            >
                <AddressAutocompleteInput
                    id="shipping_line1"
                    name="shipping_line1"
                    value={values.shipping_line1}
                    onChange={(value) => set('shipping_line1', value)}
                    onAddressPick={(picked) =>
                        setValues((current) => ({
                            ...current,
                            shipping_line1: picked.line1,
                            shipping_line2:
                                picked.line2 || current.shipping_line2,
                            shipping_city: picked.city,
                            shipping_region: picked.region,
                            shipping_postal_code: picked.postalCode,
                            shipping_country:
                                picked.country || current.shipping_country,
                        }))
                    }
                    placeholder="Start typing your address"
                    autoComplete="address-line1"
                    aria-invalid={errors.shipping_line1 !== undefined}
                />
            </Field>
            <Field
                name="shipping_line2"
                label="Apartment, suite, etc."
                optional
                wide
                error={errors.shipping_line2}
            >
                {textInput('shipping_line2', 'address-line2')}
            </Field>
            <Field
                name="shipping_city"
                label="City"
                error={errors.shipping_city}
            >
                {textInput('shipping_city', 'address-level2')}
            </Field>
            <Field
                name="shipping_region"
                label="State / region"
                error={errors.shipping_region}
            >
                {textInput('shipping_region', 'address-level1')}
            </Field>
            <Field
                name="shipping_postal_code"
                label="ZIP / postal code"
                error={errors.shipping_postal_code}
            >
                {textInput('shipping_postal_code', 'postal-code')}
            </Field>
            <Field
                name="shipping_country"
                label="Country"
                error={errors.shipping_country}
            >
                {textInput('shipping_country', 'country-name')}
            </Field>
            <Field
                name="shipping_phone"
                label="Phone"
                optional
                wide
                error={errors.shipping_phone}
            >
                <PhoneInput
                    id="shipping_phone"
                    name="shipping_phone"
                    value={values.shipping_phone}
                    onChange={(value) => set('shipping_phone', value)}
                    defaultCountry="US"
                    autoComplete="tel"
                    aria-invalid={errors.shipping_phone !== undefined}
                    popoverClassName="bg-white text-charcoal"
                />
            </Field>
        </>
    );
}

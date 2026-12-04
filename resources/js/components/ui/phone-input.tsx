import { AsYouType, parseIncompletePhoneNumber } from 'libphonenumber-js/min';
import { Check, ChevronDown, Search } from 'lucide-react';
import * as React from 'react';
import * as RPNInput from 'react-phone-number-input';
import flags from 'react-phone-number-input/flags';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';

/**
 * A phone field whose country is picked from a flag list, posting E.164.
 *
 * `className` is the field's frame and replaces the default look; `popoverClassName` is the
 * country list's surface. Both come from the caller, so the field matches the page it sits on.
 */
type PhoneInputProps = Omit<
    React.ComponentProps<'input'>,
    'onChange' | 'value' | 'ref'
> &
    Omit<RPNInput.Props<typeof RPNInput.default>, 'onChange'> & {
        /** Called with the E.164 value (e.g. "+12133734253"), or "" when cleared. */
        onChange?: (value: RPNInput.Value) => void;
        /**
         * Required: the hidden input posts THIS, not the visible text, so an uncontrolled
         * named field would post an empty string for every number typed into it.
         */
        value: RPNInput.Value | string;
        defaultCountry: RPNInput.Country;
        popoverClassName?: string;
    };

const SelectedCountry = React.createContext<RPNInput.Country>('US');

/**
 * The visible field carries no `name`: `<Form>` posts the DOM, and an untouched field would
 * post its own `+1` as the phone number.
 */
function PhoneInput({
    className,
    popoverClassName,
    onChange,
    name,
    defaultCountry,
    ...props
}: PhoneInputProps) {
    const [country, setCountry] = React.useState(
        () => RPNInput.parsePhoneNumber(props.value)?.country ?? defaultCountry,
    );

    return (
        <SelectedCountry value={country}>
            <RPNInput.default
                className={cn(
                    'flex items-stretch overflow-hidden',
                    className ??
                        'border-input focus-within:border-ring focus-within:ring-ring/50 has-aria-invalid:border-destructive has-aria-invalid:ring-destructive/20 dark:has-aria-invalid:ring-destructive/40 h-9 rounded-md border bg-transparent text-base shadow-xs focus-within:ring-[3px] md:text-sm',
                )}
                flagComponent={FlagComponent}
                countrySelectComponent={CountrySelect}
                countrySelectProps={{ popoverClassName }}
                inputComponent={PhoneTextInput}
                smartCaret={false}
                defaultCountry={defaultCountry}
                addInternationalOption={false}
                onCountryChange={(next) => setCountry(next ?? defaultCountry)}
                onChange={(value) => onChange?.(value || ('' as RPNInput.Value))}
                {...props}
            />

            {name !== undefined && (
                <input
                    type="hidden"
                    name={name}
                    value={hasNationalNumber(props.value) ? props.value : ''}
                />
            )}
        </SelectedCountry>
    );
}

/**
 * Picking a flag hands back that country's bare calling code as the value. It is kept, not
 * cleared, because the library re-seats itself from a changed value, back on the default country.
 */
function hasNationalNumber(value: string): boolean {
    const reading = new AsYouType();
    reading.input(value);

    return reading.getNumber() !== undefined;
}

/**
 * A complete number in the selected country's calling code, as its national-format digits, so
 * a typed US long-distance 1 or a pasted `+1` is not shown beside the code in the button.
 */
function nationalDigits(
    typed: string,
    country: RPNInput.Country,
): string | undefined {
    const reading = new AsYouType(country);
    reading.input(typed);

    const number = reading.getNumber();

    return number?.isValid() &&
        number.countryCallingCode === RPNInput.getCountryCallingCode(country)
        ? number.formatNational().replace(/\D/g, '')
        : undefined;
}

/**
 * Unchanged digits are dropped: the library takes an unchanged number for a Backspace and
 * deletes a digit.
 */
function PhoneTextInput({
    className,
    value,
    onChange,
    ...props
}: React.ComponentProps<'input'>) {
    const country = React.use(SelectedCountry);

    return (
        <input
            value={value}
            onChange={(event) => {
                const digits = nationalDigits(event.target.value, country);

                if (digits === undefined) {
                    onChange?.(event);
                } else if (digits !== parseIncompletePhoneNumber(String(value))) {
                    event.target.value = digits;
                    onChange?.(event);
                }
            }}
            className={cn(
                'h-full! min-w-0 flex-1 bg-transparent px-3 text-inherit outline-none placeholder:opacity-40',
                className,
            )}
            {...props}
        />
    );
}

type CountryOption = { label: string; value: RPNInput.Country };

type CountrySelectProps = {
    disabled?: boolean;
    value: RPNInput.Country;
    options: { label: string; value: RPNInput.Country | undefined }[];
    onChange: (country: RPNInput.Country) => void;
    popoverClassName?: string;
};

/** Surfaced above the alphabetical list, because almost every customer is in one of them. */
const PINNED_COUNTRIES: RPNInput.Country[] = ['US', 'CA'];

function CountrySelect({
    disabled,
    value,
    options,
    onChange,
    popoverClassName,
}: CountrySelectProps) {
    const [open, setOpen] = React.useState(false);
    const [search, setSearch] = React.useState('');
    const searchRef = React.useRef<HTMLInputElement>(null);
    const selectedRef = React.useRef<HTMLButtonElement>(null);
    const descriptionId = React.useId();

    const all = options.filter(
        (option): option is CountryOption => option.value !== undefined,
    );

    const pinned = PINNED_COUNTRIES.map((code) =>
        all.find((option) => option.value === code),
    ).filter((option): option is CountryOption => option !== undefined);

    const countries = [
        ...pinned,
        ...all.filter((option) => !PINNED_COUNTRIES.includes(option.value)),
    ];

    const query = search.trim().toLowerCase();

    /* Name or calling code, so "+44" and "United Kingdom" both find it. */
    const filtered = query
        ? countries.filter(
              (option) =>
                  option.label.toLowerCase().includes(query) ||
                  RPNInput.getCountryCallingCode(option.value).includes(
                      query.replace('+', ''),
                  ),
          )
        : countries;

    const pinnedShown = query ? 0 : pinned.length;
    const countryName =
        all.find((option) => option.value === value)?.label ?? value;
    const callingCode = RPNInput.getCountryCallingCode(value);

    return (
        <>
            <Popover
                open={open}
                modal
                onOpenChange={(next) => {
                    setOpen(next);

                    if (!next) {
                        setSearch('');
                    }
                }}
            >
                <PopoverTrigger asChild>
                    <button
                        type="button"
                        className="flex h-full! shrink-0 items-center gap-1.5 bg-transparent pr-2 pl-3 text-inherit outline-none hover:bg-current/[0.04] focus-visible:bg-current/[0.08]"
                        disabled={disabled}
                        aria-label="Select country"
                        aria-describedby={descriptionId}
                    >
                        <FlagComponent
                            country={value}
                            countryName={countryName}
                        />
                        <span className="tabular-nums">+{callingCode}</span>
                        <ChevronDown
                            className={cn(
                                'size-3.5 opacity-60',
                                disabled && 'hidden',
                            )}
                        />
                    </button>
                </PopoverTrigger>

                <PopoverContent
                    className={cn('w-72 p-0', popoverClassName)}
                    align="start"
                    /* A phone's keyboard would cover the list, so touch focuses the selected row. */
                    onOpenAutoFocus={(event) => {
                        event.preventDefault();
                        (window.matchMedia('(pointer: coarse)').matches
                            ? selectedRef.current
                            : searchRef.current
                        )?.focus();
                    }}
                >
                    <div className="flex items-center border-b border-current/10 px-3">
                        <Search className="mr-2 size-4 shrink-0 opacity-50" />
                        <input
                            ref={searchRef}
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search country"
                            className="h-10 w-full bg-transparent text-base text-inherit outline-none placeholder:opacity-50 md:text-sm"
                        />
                    </div>

                    {filtered.length === 0 ? (
                        <div className="px-3 py-6 text-center text-sm opacity-60">
                            No country found.
                        </div>
                    ) : (
                        <div className="max-h-[300px] overflow-y-auto p-1">
                            {filtered.map((option, index) => (
                                <React.Fragment key={option.value}>
                                    <button
                                        ref={
                                            option.value === value
                                                ? selectedRef
                                                : undefined
                                        }
                                        type="button"
                                        onClick={() => {
                                            onChange(option.value);
                                            setOpen(false);
                                        }}
                                        className={cn(
                                            'relative flex w-full items-center gap-2 rounded-sm px-2 py-2 text-left text-sm outline-none select-none pointer-coarse:py-3',
                                            'hover:bg-current/[0.06] focus-visible:bg-current/[0.06]',
                                            /*
                                             * ~250 rows open at once, each holding a flag
                                             * that is a real SVG of its own. Laying out and
                                             * painting all of them is what made the list
                                             * slow to appear; this skips that work for the
                                             * rows below the fold until they scroll in.
                                             * The hint is the row's own height, so the
                                             * scrollbar is right before anything is measured.
                                             */
                                            '[contain-intrinsic-size:auto_36px] [content-visibility:auto] pointer-coarse:[contain-intrinsic-size:auto_44px]',
                                            option.value === value &&
                                                'bg-current/[0.08]',
                                        )}
                                    >
                                        <FlagComponent
                                            country={option.value}
                                            countryName={option.label}
                                        />
                                        <span className="flex-1 truncate">
                                            {option.label}
                                        </span>
                                        <span className="w-12 text-right tabular-nums opacity-60">
                                            +
                                            {RPNInput.getCountryCallingCode(
                                                option.value,
                                            )}
                                        </span>
                                        <Check
                                            className={cn(
                                                'size-4',
                                                option.value === value
                                                    ? 'opacity-100'
                                                    : 'opacity-0',
                                            )}
                                        />
                                    </button>

                                    {index === pinnedShown - 1 &&
                                        filtered.length > pinnedShown && (
                                            <div className="my-1 h-px bg-current opacity-10" />
                                        )}
                                </React.Fragment>
                            ))}
                        </div>
                    )}
                </PopoverContent>
            </Popover>

            <span id={descriptionId} className="sr-only">
                {countryName}, +{callingCode}
            </span>
            <span
                aria-hidden
                className="h-1/2 w-px shrink-0 self-center bg-current opacity-15"
            />
        </>
    );
}

function FlagComponent({ country, countryName }: RPNInput.FlagProps) {
    const Flag = flags[country];

    return (
        <span className="bg-foreground/20 flex h-4 w-6 shrink-0 overflow-hidden rounded-sm [&_svg:not([class*='size-'])]:size-full">
            {Flag && <Flag title={countryName} />}
        </span>
    );
}

export { PhoneInput };
export { isValidPhoneNumber } from 'react-phone-number-input';

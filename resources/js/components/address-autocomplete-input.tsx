import { MapPin } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import type { ComponentProps } from 'react';
import { Input } from '@/components/ui/input';
import { loadPlacesLibrary, toPickedAddress } from '@/lib/google-places';
import type { PickedAddress } from '@/lib/google-places';
import { cn } from '@/lib/utils';
import type {
    AutocompleteSessionToken,
    PlacePrediction,
} from '@/types/google-maps';

type AddressAutocompleteInputProps = Omit<
    ComponentProps<'input'>,
    'value' | 'onChange'
> & {
    value: string;
    onChange: (value: string) => void;
    onAddressPick: (address: PickedAddress) => void;
};

const MIN_QUERY_LENGTH = 3;

/**
 * A street address field that suggests addresses from Google Places as it is typed. Picking
 * one hands every part to `onAddressPick`; without a Maps key it is a plain input.
 */
export function AddressAutocompleteInput({
    value,
    onChange,
    onAddressPick,
    className,
    ...props
}: AddressAutocompleteInputProps) {
    const listId = useId();
    const [predictions, setPredictions] = useState<PlacePrediction[]>([]);
    const [activeIndex, setActiveIndex] = useState(-1);
    const [query, setQuery] = useState<string | null>(null);
    const sessionToken = useRef<AutocompleteSessionToken | null>(null);
    const isOpen = predictions.length > 0;

    useEffect(() => {
        const library = loadPlacesLibrary();

        if (
            query === null ||
            library === null ||
            query.trim().length < MIN_QUERY_LENGTH
        ) {
            setPredictions([]);

            return;
        }

        let isCurrent = true;
        const timer = window.setTimeout(async () => {
            try {
                const places = await library;

                sessionToken.current ??= new places.AutocompleteSessionToken();

                const { suggestions } =
                    await places.AutocompleteSuggestion.fetchAutocompleteSuggestions(
                        {
                            input: query,
                            sessionToken: sessionToken.current,
                            includedPrimaryTypes: [
                                'street_address',
                                'premise',
                                'subpremise',
                            ],
                        },
                    );

                if (isCurrent) {
                    setPredictions(
                        suggestions
                            .flatMap((suggestion) =>
                                suggestion.placePrediction
                                    ? [suggestion.placePrediction]
                                    : [],
                            )
                            .slice(0, 5),
                    );
                    setActiveIndex(-1);
                }
            } catch (error) {
                console.warn('Address suggestions failed.', error);

                if (isCurrent) {
                    setPredictions([]);
                }
            }
        }, 250);

        return () => {
            isCurrent = false;
            window.clearTimeout(timer);
        };
    }, [query]);

    async function pick(prediction: PlacePrediction) {
        setPredictions([]);
        setQuery(null);

        const { place } = await prediction
            .toPlace()
            .fetchFields({ fields: ['addressComponents'] });
        // A place's details end the billing session that its suggestions started.
        sessionToken.current = null;

        const address = toPickedAddress(place.addressComponents ?? []);

        onAddressPick({
            ...address,
            line1: address.line1 || (prediction.mainText?.text ?? ''),
        });
    }

    return (
        <div className="relative">
            <Input
                {...props}
                value={value}
                onChange={(event) => {
                    onChange(event.target.value);
                    setQuery(event.target.value);
                }}
                onKeyDown={(event) => {
                    if (!isOpen) {
                        return;
                    }

                    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                        event.preventDefault();
                        const step = event.key === 'ArrowDown' ? 1 : -1;
                        setActiveIndex(
                            (current) =>
                                (current + step + predictions.length) %
                                predictions.length,
                        );
                    } else if (event.key === 'Enter' && activeIndex >= 0) {
                        event.preventDefault();
                        void pick(predictions[activeIndex]);
                    } else if (event.key === 'Escape') {
                        setPredictions([]);
                    }
                }}
                onBlur={() => setPredictions([])}
                role="combobox"
                aria-autocomplete="list"
                aria-expanded={isOpen}
                aria-controls={listId}
                aria-activedescendant={
                    activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined
                }
                className={className}
            />

            {isOpen && (
                <div className="absolute inset-x-0 top-full z-20 mt-1 overflow-hidden rounded-xl bg-white shadow-lg ring-1 ring-charcoal/10">
                    <ul id={listId} role="listbox" className="py-1">
                        {predictions.map((prediction, index) => (
                            <li
                                key={prediction.placeId}
                                id={`${listId}-${index}`}
                                role="option"
                                aria-selected={index === activeIndex}
                                // Keeps focus in the field, so its blur doesn't close the list first.
                                onMouseDown={(event) => event.preventDefault()}
                                onClick={() => void pick(prediction)}
                                onMouseEnter={() => setActiveIndex(index)}
                                className={cn(
                                    'flex cursor-pointer items-start gap-3 px-3 py-2 text-sm',
                                    index === activeIndex && 'bg-sand/60',
                                )}
                            >
                                <MapPin className="mt-0.5 size-4 shrink-0 text-charcoal/40" />
                                <span className="min-w-0">
                                    <span className="block truncate font-medium text-charcoal">
                                        {prediction.mainText?.text ??
                                            prediction.text.text}
                                    </span>
                                    {prediction.secondaryText && (
                                        <span className="block truncate text-charcoal/60">
                                            {prediction.secondaryText.text}
                                        </span>
                                    )}
                                </span>
                            </li>
                        ))}
                    </ul>
                    <p className="border-t border-charcoal/5 px-3 py-1.5 text-right text-[0.7rem] text-charcoal/40">
                        Powered by Google
                    </p>
                </div>
            )}
        </div>
    );
}

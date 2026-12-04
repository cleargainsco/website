import type { AddressComponent, PlacesLibrary } from '@/types/google-maps';

const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || null;

let placesLibrary: Promise<PlacesLibrary> | null = null;

/**
 * Null when this build has no Maps key, so the address field stays a plain input.
 */
export function loadPlacesLibrary(): Promise<PlacesLibrary> | null {
    if (apiKey === null || typeof window === 'undefined') {
        return null;
    }

    placesLibrary ??= new Promise<PlacesLibrary>((resolve, reject) => {
        const callbackName = '__googleMapsReady';

        Object.assign(window, {
            [callbackName]: () => {
                window
                    .google!.maps.importLibrary('places')
                    .then(resolve, reject);
            },
        });

        const element = document.createElement('script');
        element.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&v=weekly&loading=async&callback=${callbackName}`;
        element.async = true;
        element.onerror = () => {
            placesLibrary = null;
            reject(new Error('Google Maps did not load.'));
        };
        document.head.appendChild(element);
    });

    return placesLibrary;
}

export type PickedAddress = {
    line1: string;
    line2: string;
    city: string;
    region: string;
    postalCode: string;
    country: string;
};

export function toPickedAddress(components: AddressComponent[]): PickedAddress {
    const part = (type: string, form: 'longText' | 'shortText' = 'longText') =>
        components.find((component) => component.types.includes(type))?.[
            form
        ] ?? '';

    return {
        line1: [part('street_number'), part('route')].filter(Boolean).join(' '),
        line2: part('subpremise'),
        city:
            part('locality') ||
            part('postal_town') ||
            part('sublocality_level_1') ||
            part('administrative_area_level_2'),
        region: part('administrative_area_level_1', 'shortText'),
        postalCode: part('postal_code'),
        country: part('country'),
    };
}

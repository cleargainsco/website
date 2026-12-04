export type FormattableText = { text: string };

export type AddressComponent = {
    longText: string | null;
    shortText: string | null;
    types: string[];
};

export type Place = {
    addressComponents?: AddressComponent[];
    fetchFields(options: { fields: string[] }): Promise<{ place: Place }>;
};

export type PlacePrediction = {
    placeId: string;
    text: FormattableText;
    mainText: FormattableText | null;
    secondaryText: FormattableText | null;
    toPlace(): Place;
};

export type AutocompleteSessionToken = object;

export type PlacesLibrary = {
    AutocompleteSessionToken: new () => AutocompleteSessionToken;
    AutocompleteSuggestion: {
        fetchAutocompleteSuggestions(request: {
            input: string;
            sessionToken: AutocompleteSessionToken;
            includedPrimaryTypes?: string[];
        }): Promise<{
            suggestions: { placePrediction: PlacePrediction | null }[];
        }>;
    };
};

export type GoogleMaps = {
    maps: { importLibrary(name: 'places'): Promise<PlacesLibrary> };
};

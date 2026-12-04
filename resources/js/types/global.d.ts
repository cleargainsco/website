import type { Auth } from '@/types/auth';
import type { GoogleMaps } from '@/types/google-maps';
import type { ShippingOffer, WelcomeOfferCopy } from '@/types/marketing';

declare global {
    interface Window {
        dataLayer?: unknown[];
        gtag?: {
            (command: 'js', loadedAt: Date): void;
            (command: 'set', parameters: Record<string, unknown>): void;
            (
                command: 'config',
                measurementId: string,
                parameters: Record<string, unknown>,
            ): void;
            (command: 'event', eventName: string): void;
        };
        google?: GoogleMaps;
    }
}

declare module 'react' {
    interface InputHTMLAttributes<T> {
        passwordrules?: string;
    }
}

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: {
            name: string;
            auth: Auth;
            sidebarOpen: boolean;
            supportEmail: string;
            cartCount: number;
            ageVerified: boolean;
            welcomeOffer: WelcomeOfferCopy | null;
            shippingOffer: ShippingOffer | null;
            [key: string]: unknown;
        };
    }
}

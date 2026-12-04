import { router } from '@inertiajs/react';
import { Permission } from '@/types/enums';

const measurementId =
    import.meta.env.VITE_GOOGLE_ANALYTICS_MEASUREMENT_ID || null;

function loadGoogleTag(id: string): NonNullable<Window['gtag']> {
    const dataLayer = (window.dataLayer ??= []);
    // gtag.js reads only an Arguments object off the data layer, never an array.
    const gtag: NonNullable<Window['gtag']> = function () {
        dataLayer.push(arguments);
    };

    window.gtag = gtag;

    gtag('js', new Date());
    // Until the app names the page, gtag's own events must not report the address, title or referrer.
    gtag('set', {
        page_location: `${window.location.origin}/`,
        page_title: '',
        page_referrer: '',
    });
    gtag('config', id, { send_page_view: false });

    const element = document.createElement('script');
    element.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
    element.async = true;
    document.head.appendChild(element);

    return gtag;
}

export function trackPageViews(
    isPublicPage: (component: string) => boolean,
): void {
    if (!measurementId) {
        return;
    }

    const gtag = loadGoogleTag(measurementId);
    let lastSentUrl: string | undefined;
    let pageReferrer =
        document.referrer === '' ? '' : new URL('/', document.referrer).href;

    router.on('navigate', (event) => {
        const { page } = event.detail;

        if (page.url === lastSentUrl) {
            return;
        }

        const isPublic = isPublicPage(page.component);
        const { user, permissions } = page.props.auth;
        // Account and admin URLs carry order numbers, so they report the page component instead.
        const pageLocation = isPublic
            ? new URL(page.url, window.location.origin).href
            : `${window.location.origin}/${page.component}`;

        gtag('set', {
            page_location: pageLocation,
            page_title: page.component,
            page_referrer: pageReferrer,
            content_group: isPublic ? 'storefront' : 'signed-in',
            user_id: user?.id ?? null,
            traffic_type: permissions.includes(Permission.AdminAccess)
                ? 'internal'
                : null,
        });
        gtag('event', 'page_view');

        lastSentUrl = page.url;
        pageReferrer = pageLocation;
    });
}

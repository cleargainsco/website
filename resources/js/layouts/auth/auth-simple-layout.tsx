import type { AuthLayoutProps } from '@/types';

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <div className="px-6 py-14 lg:py-20">
            <div className="mx-auto w-full max-w-md rounded-3xl bg-white p-8 shadow-xl ring-1 shadow-deep-ocean/5 ring-charcoal/5 sm:p-10">
                <div className="mb-8 space-y-2 text-center">
                    <h1 className="font-serif text-3xl font-medium text-deep-ocean">
                        {title}
                    </h1>
                    {description && (
                        <p className="text-sm text-charcoal/60">
                            {description}
                        </p>
                    )}
                </div>
                {children}
            </div>
        </div>
    );
}

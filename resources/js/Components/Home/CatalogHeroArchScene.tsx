import React from 'react';
import { HOME_EDITORIAL_MEDIA } from '@/lib/homeEditorialConfig';

/**
 * Minimal Luxury Iranian Arch Hero Frame (`CatalogHeroArchScene`):
 * - Displays a single powerful workshop photograph inside a clean Iranian pointed arch.
 * - Zero collage thumbnails, zero slides, zero figure/badge clutter.
 * - Reads image source from `HOME_EDITORIAL_MEDIA.heroArchPrimary` so it remains
 *   1-line replaceable when real studio photography arrives.
 */
export default function CatalogHeroArchScene() {
    const heroPhoto = HOME_EDITORIAL_MEDIA.heroArchPrimary;

    return (
        <div
            data-testid="catalog-hero-arch-scene"
            className="relative mx-auto w-full max-w-[460px] lg:max-w-[500px]"
        >
            <figure
                className="catalog-arch-frame relative overflow-hidden"
                style={{
                    backgroundColor: '#061C14',
                    border: '1px solid rgba(200, 154, 84, 0.55)',
                    boxShadow: '0 28px 60px -20px rgba(2, 10, 7, 0.82)',
                }}
            >
                <div className="relative aspect-[4/3.1] w-full overflow-hidden sm:aspect-[4/3.8] lg:aspect-[4/4.2]">
                    <img
                        src={heroPhoto.src}
                        alt={heroPhoto.alt}
                        referrerPolicy="no-referrer"
                        className="size-full object-cover object-center"
                    />
                    <div
                        className="pointer-events-none absolute inset-0"
                        style={{
                            background:
                                'linear-gradient(180deg, rgba(5, 22, 15, 0.04) 0%, rgba(5, 22, 15, 0.02) 60%, rgba(6, 28, 20, 0.58) 100%)',
                        }}
                        aria-hidden="true"
                    />
                </div>
            </figure>
        </div>
    );
}

import React from 'react';

/**
 * PDF v2 Multi-Layer Horizon & Iranian Rosette Transition Band
 * Bridges the Warm Cream Parchment (#curriculum-roadmap) section into the
 * Deep Emerald & Cypress (#for-parents) section with layered sage/meadow/emerald hills,
 * terracotta copper ribbon, S-curved cream path, and central 8-petal copper/bronze shamsa.
 */
export default function CatalogSectionDivider() {
    return (
        <div
            aria-hidden="true"
            className="relative overflow-hidden"
            style={{ backgroundColor: 'var(--catalog-paper)' }}
        >
            {/* Multi-Layered Hill & Copper Ribbon SVG Wave */}
            <svg
                viewBox="0 0 1440 84"
                preserveAspectRatio="none"
                className="block h-14 w-full sm:h-20"
            >
                {/* Distant Sage Leaf Hill (#6F8F61) */}
                <path
                    d="M0 44 C 260 12, 540 62, 840 30 C 1100 6, 1290 48, 1440 26 L 1440 84 L 0 84 Z"
                    fill="#6F8F61"
                    fillOpacity="0.88"
                />
                {/* Terracotta Copper Earth Band (#C9652B) */}
                <path
                    d="M0 54 C 310 26, 620 68, 940 38 C 1180 18, 1330 56, 1440 40 L 1440 84 L 0 84 Z"
                    fill="#C9652B"
                />
                {/* Meadow Emerald Hill (#2E6A47) */}
                <path
                    d="M0 62 C 340 36, 680 74, 1020 46 C 1220 30, 1350 62, 1440 48 L 1440 84 L 0 84 Z"
                    fill="#2E6A47"
                />
                {/* Foreground Deep Cypress / Catalog Emerald Base (#0B2F22) */}
                <path
                    d="M0 70 C 380 48, 760 82, 1120 58 C 1280 46, 1380 68, 1440 60 L 1440 84 L 0 84 Z"
                    fill="#0B2F22"
                />
                {/* Matte Bronze Gold Hairline Accent (#C89A54) */}
                <path
                    d="M0 70 C 380 48, 760 82, 1120 58 C 1280 46, 1380 68, 1440 60"
                    fill="none"
                    stroke="#C89A54"
                    strokeWidth="2"
                />
            </svg>

            {/* Central 8-Petal Iranian Shamsa Medallion Floating on the Horizon */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div
                    className="flex items-center gap-2.5 rounded-full border-2 px-4 py-1.5 shadow-md"
                    style={{
                        backgroundColor: '#FFF5D9',
                        borderColor: '#C89A54',
                    }}
                >
                    <svg viewBox="0 0 28 28" className="size-5" fill="none">
                        {/* 8-Pointed Star Rosette (شمسه ۸ پر کاتالوگ) */}
                        <polygon
                            points="14,2 17,9 24,6 20,13 26,14 20,15 24,22 17,19 14,26 11,19 4,22 8,15 2,14 8,13 4,6 11,9"
                            fill="#C9652B"
                            stroke="#C89A54"
                            strokeWidth="0.9"
                        />
                        <circle cx="14" cy="14" r="4.2" fill="#15543A" stroke="#FFF5D9" strokeWidth="1" />
                        <circle cx="14" cy="14" r="1.6" fill="#FFF5D9" />
                    </svg>
                    <span className="text-[11px] font-black tracking-tight" style={{ color: '#0B2F22' }}>
                        همراهی خانواده و مدرسه رشد
                    </span>
                </div>
            </div>
        </div>
    );
}

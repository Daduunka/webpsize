import React, { useId } from 'react';

// Značka WebPsize (logo D2 „Stopa pixelů“). Předloha: build/logo/znacka.svg, generuje scripts/build-icons.cjs.
// Barvy přechodu jsou v CSS proměnných --brand-1/2/3, ve světlém motivu jsou tmavší kvůli kontrastu.
const BrandMark = ({ height = 24, title, style }) => {
    const gid = `wm-${useId().replace(/:/g, '')}`;
    return (
        <svg
            viewBox="0 28 580 440"
            height={height}
            width={(height * 580) / 440}
            role={title ? 'img' : undefined}
            aria-label={title}
            aria-hidden={title ? undefined : true}
            style={{ display: 'block', flex: 'none', ...style }}
        >
            <defs>
                <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" style={{ stopColor: 'var(--brand-1)' }} />
                    <stop offset=".55" style={{ stopColor: 'var(--brand-2)' }} />
                    <stop offset="1" style={{ stopColor: 'var(--brand-3)' }} />
                </linearGradient>
            </defs>
            <path d="M42 82 L162 422 L292 162 L422 422 L466 297" fill="none" stroke={`url(#${gid})`} strokeWidth="78" strokeLinecap="round" strokeLinejoin="round" />
            <g style={{ fill: 'var(--brand-2)' }}>
                <rect x="465" y="196" width="66" height="66" rx="12" />
                <rect x="503" y="128" width="50" height="50" rx="10" opacity=".85" />
                <rect x="530" y="74" width="36" height="36" rx="8" opacity=".7" />
            </g>
            <rect x="551" y="34" width="24" height="24" rx="6" opacity=".55" style={{ fill: 'var(--brand-1)' }} />
        </svg>
    );
};

export default BrandMark;

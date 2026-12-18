import React from 'react';

export function BrandLogo({ dark = true }: { dark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        width="30"
        height="30"
        viewBox="0 0 30 30"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="ac-master-grad" x1="2" y1="2" x2="28" y2="28" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E5E7EB" />
            <stop offset="100%" stopColor="#9CA3AF" />
          </linearGradient>
        </defs>
        <rect
          width="30"
          height="30"
          rx="8"
          fill={dark ? 'url(#ac-master-grad)' : '#14161A'}
        />
        <path
          d="M9 20.5L15 8.5L21 20.5"
          stroke={dark ? '#0B0C0E' : '#F3F4F6'}
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M11.4 16.4H18.6"
          stroke={dark ? '#374151' : '#D1D5DB'}
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      </svg>
      <span
        className={`font-display text-lg font-bold tracking-tight ${
          dark ? 'text-[#F3F4F6]' : 'text-[#14161A]'
        }`}
      >
        AlumniConnect
      </span>
    </span>
  );
}

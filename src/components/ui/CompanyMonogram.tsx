import React from 'react';

const PALETTE = [
  'bg-[#1E2025] text-zinc-200 border-white/15',
  'bg-[#262930] text-zinc-100 border-white/20',
  'bg-[#181A1F] text-zinc-300 border-white/15',
  'bg-[#2D3139] text-zinc-100 border-white/20',
];

export function CompanyMonogram({ company, size = 'md' }: { company: string; size?: 'sm' | 'md' | 'lg' }) {
  const letters =
    company
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || '')
      .join('') || 'CO';

  const hash = company.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const colorClass = PALETTE[hash % PALETTE.length];

  const sizeClass =
    size === 'sm'
      ? 'w-9 h-9 text-xs rounded-lg'
      : size === 'lg'
      ? 'w-12 h-12 text-base rounded-xl'
      : 'w-10 h-10 text-sm rounded-xl';

  return (
    <div
      aria-hidden="true"
      className={`${sizeClass} ${colorClass} border font-display font-bold flex items-center justify-center shrink-0`}
    >
      {letters}
    </div>
  );
}

import React from 'react';

export function MentorCardSkeleton() {
  return (
    <div className="saas-card rounded-2xl p-6 space-y-4 animate-pulse">
      <div className="flex items-start gap-4">
        <div className="w-16 h-16 rounded-xl bg-white/10 shrink-0" />
        <div className="flex-1 space-y-2 pt-1">
          <div className="h-4 w-3/4 bg-white/10 rounded" />
          <div className="h-3.5 w-2/3 bg-white/5 rounded" />
          <div className="h-3 w-1/3 bg-white/15 rounded" />
        </div>
      </div>
      <div className="h-3 w-5/6 bg-white/5 rounded" />
      <div className="space-y-1.5">
        <div className="h-3 w-full bg-white/5 rounded" />
        <div className="h-3 w-4/5 bg-white/5 rounded" />
      </div>
      <div className="flex gap-2 pt-1">
        <div className="h-6 w-16 bg-white/5 rounded-md" />
        <div className="h-6 w-20 bg-white/5 rounded-md" />
        <div className="h-6 w-14 bg-white/5 rounded-md" />
      </div>
      <div className="pt-4 border-t border-white/10 flex gap-2.5">
        <div className="h-9 flex-1 bg-white/10 rounded-lg" />
        <div className="h-9 flex-1 bg-white/15 rounded-lg" />
      </div>
    </div>
  );
}

export function ListRowSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="divide-y divide-white/10 animate-pulse">
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="py-3.5 flex items-center justify-between gap-4">
          <div className="space-y-2 flex-1">
            <div className="h-3.5 w-2/3 bg-white/10 rounded" />
            <div className="h-3 w-1/2 bg-white/5 rounded" />
          </div>
          <div className="h-6 w-20 bg-white/5 rounded-md shrink-0" />
        </div>
      ))}
    </div>
  );
}

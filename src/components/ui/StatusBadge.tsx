import React from 'react';
import { CheckCircle2, Clock, XCircle, ShieldCheck, CircleSlash } from 'lucide-react';

type StatusKind =
  | 'pending'
  | 'accepted'
  | 'rejected'
  | 'completed'
  | 'verified'
  | 'scheduled'
  | 'cancelled'
  | 'active'
  | 'closed';

const STATUS_META: Record<StatusKind, { label: string; colorClass: string; Icon: React.ElementType }> = {
  pending: { label: 'Pending Review', colorClass: 'text-amber-300', Icon: Clock },
  accepted: { label: 'Accepted', colorClass: 'text-emerald-300', Icon: CheckCircle2 },
  rejected: { label: 'Declined', colorClass: 'text-rose-300', Icon: XCircle },
  completed: { label: 'Completed', colorClass: 'text-zinc-200', Icon: CheckCircle2 },
  verified: { label: 'Verified Alumni', colorClass: 'text-zinc-200', Icon: ShieldCheck },
  scheduled: { label: 'Scheduled', colorClass: 'text-zinc-300', Icon: Clock },
  cancelled: { label: 'Cancelled', colorClass: 'text-zinc-400', Icon: CircleSlash },
  active: { label: 'Open', colorClass: 'text-emerald-300', Icon: CheckCircle2 },
  closed: { label: 'Closed', colorClass: 'text-zinc-400', Icon: CircleSlash },
};

export function StatusText({ status }: { status: StatusKind }) {
  const meta = STATUS_META[status] || STATUS_META.pending;
  const Icon = meta.Icon;
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${meta.colorClass}`}>
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{meta.label}</span>
    </span>
  );
}

'use client';

import { Star } from 'lucide-react';

export function TicketStatusBadge({ status }) {
  const styles = {
    Open: 'bg-cerulean-50 text-cerulean-800 border-cerulean-200',
    'In Progress': 'bg-amber-50 text-amber-800 border-amber-200',
    Resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Closed: 'bg-slate-100 text-slate-700 border-slate-300',
  };
  const dot = {
    Open: 'bg-cerulean-500',
    'In Progress': 'bg-amber-500',
    Resolved: 'bg-emerald-500',
    Closed: 'bg-slate-500',
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border whitespace-nowrap ${
        styles[status] || styles.Open
      }`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dot[status] || dot.Open}`} aria-hidden="true" />
      {status}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  const styles = {
    Low: 'bg-slate-100 text-slate-700 border-slate-200',
    Medium: 'bg-royal-50 text-royal-700 border-royal-200',
    High: 'bg-amber-50 text-amber-800 border-amber-200',
    Urgent: 'bg-rose-50 text-rose-700 border-rose-200',
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-bold border whitespace-nowrap ${
        styles[priority] || styles.Medium
      }`}
    >
      {priority}
    </span>
  );
}

export function SegmentBadge({ segment }) {
  const styles = {
    Regular: 'bg-slate-100 text-slate-700 border-slate-200',
    Repeat: 'bg-cerulean-50 text-cerulean-800 border-cerulean-200',
    VIP: 'bg-amber-50 text-amber-800 border-amber-200',
    Corporate: 'bg-royal-50 text-royal-700 border-royal-200',
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-bold border whitespace-nowrap ${
        styles[segment] || styles.Regular
      }`}
    >
      {segment}
    </span>
  );
}

export function StarRatingDisplay({ value, size = 'sm' }) {
  if (!value) {
    return <span className="text-[11px] text-slate-500 italic">Belum dirating</span>;
  }
  const iconCls = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4';
  return (
    <span className="inline-flex items-center gap-0.5" title={`Rating ${value}/5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`${iconCls} ${
            n <= value ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
          }`}
          aria-hidden="true"
        />
      ))}
      <span className="ml-1 text-[11px] font-bold text-slate-700">{value}.0</span>
    </span>
  );
}

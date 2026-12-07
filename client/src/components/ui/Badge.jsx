const VARIANTS = {
  paid: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20',
  today: 'bg-amber-50 text-amber-700 ring-1 ring-amber-600/20',
  upcoming: 'bg-sky-50 text-sky-700 ring-1 ring-sky-600/20',
  overdue: 'bg-rose-50 text-rose-700 ring-1 ring-rose-600/20',
  advance: 'bg-amber-50 text-amber-800 ring-1 ring-amber-600/20',
  neutral: 'bg-slate-100 text-slate-700 ring-1 ring-slate-500/15',
};

export default function Badge({ variant = 'neutral', children, className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold tracking-wide ${
        VARIANTS[variant] || VARIANTS.neutral
      } ${className}`}
    >
      {children}
    </span>
  );
}

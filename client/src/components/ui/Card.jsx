export function Card({ children, className = '' }) {
  return (
    <div className={`bg-white border border-slate-200/80 rounded-xl shadow-sm ${className}`}>
      {children}
    </div>
  );
}

export function CardHeader({ title, subtitle, action, className = '' }) {
  return (
    <div
      className={`px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2 ${className}`}
    >
      <div>
        <h3 className="text-base font-bold text-slate-900">{title}</h3>
        {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function SkeletonRows({ count = 3 }) {
  return (
    <div className="space-y-3 p-5" aria-busy="true" aria-label="Loading content">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="h-14 rounded-lg bg-slate-100 animate-pulse" />
      ))}
    </div>
  );
}

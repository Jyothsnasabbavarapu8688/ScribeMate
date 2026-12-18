import React from 'react';

export function Card({ children, className = '', padding = 'p-6', ...props }) {
  return (
    <div
      className={`bg-surface-card rounded-2xl border border-slate-200/90 shadow-soft transition-shadow ${padding} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ title, subtitle, action, className = '' }) {
  return (
    <div className={`flex flex-wrap items-start justify-between gap-3 mb-5 ${className}`}>
      <div>
        <h3 className="text-lg font-extrabold tracking-tight text-ink-main">{title}</h3>
        {subtitle && <p className="text-sm text-ink-secondary mt-1">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

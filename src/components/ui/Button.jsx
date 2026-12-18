import React from 'react';
import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary: 'bg-primary text-white hover:bg-primary-hover border border-transparent shadow-sm',
  secondary: 'bg-secondary text-white hover:bg-secondary-hover border border-transparent shadow-sm',
  outline: 'bg-white text-ink-main border border-surface-border hover:bg-slate-50',
  ghost: 'bg-transparent text-ink-secondary hover:bg-slate-100 hover:text-ink-main border border-transparent',
  danger: 'bg-semantic-error text-white hover:bg-red-800 border border-transparent shadow-sm',
};

const SIZES = {
  sm: 'px-4 py-2.5 text-sm min-h-[48px]',
  md: 'px-5 py-3 text-base min-h-[48px]',
  lg: 'px-6 py-3.5 text-base min-h-[52px]',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  type = 'button',
  className = '',
  icon: Icon,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition focus-visible:outline-none disabled:opacity-50 disabled:cursor-not-allowed ${
        VARIANTS[variant] || VARIANTS.primary
      } ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
      ) : Icon ? (
        <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
      ) : null}
      <span>{children}</span>
    </button>
  );
}

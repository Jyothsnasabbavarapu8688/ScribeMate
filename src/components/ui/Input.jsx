import React, { useId } from 'react';

export const Input = React.forwardRef(function Input(
  { label, error, hint, id, className = '', required, ...props },
  ref
) {
  const autoId = useId();
  const inputId = id || autoId;
  const errorId = `${inputId}-error`;
  const hintId = `${inputId}-hint`;

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="block text-sm font-semibold text-ink-main mb-1.5">
          {label}
          {required && (
            <span className="text-semantic-error ml-1" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      <input
        ref={ref}
        id={inputId}
        aria-invalid={Boolean(error)}
        aria-describedby={
          [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ') || undefined
        }
        className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border bg-white text-ink-main placeholder:text-ink-muted transition ${
          error
            ? 'border-semantic-error focus:ring-2 focus:ring-red-200'
            : 'border-surface-border focus:border-primary focus:ring-2 focus:ring-primary-light'
        } ${className}`}
        {...props}
      />
      {hint && !error && (
        <p id={hintId} className="text-xs text-ink-secondary mt-1.5">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="text-xs font-medium text-semantic-error mt-1.5">
          {error}
        </p>
      )}
    </div>
  );
});

export const Textarea = React.forwardRef(function Textarea(
  { label, error, hint, id, className = '', required, rows = 3, ...props },
  ref
) {
  const autoId = useId();
  const inputId = id || autoId;
  const errorId = `${inputId}-error`;

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="block text-sm font-semibold text-ink-main mb-1.5">
          {label}
          {required && (
            <span className="text-semantic-error ml-1" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      <textarea
        ref={ref}
        id={inputId}
        rows={rows}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={`w-full px-3.5 py-2.5 rounded-xl border bg-white text-ink-main placeholder:text-ink-muted transition ${
          error
            ? 'border-semantic-error focus:ring-2 focus:ring-red-200'
            : 'border-surface-border focus:border-primary focus:ring-2 focus:ring-primary-light'
        } ${className}`}
        {...props}
      />
      {hint && !error && <p className="text-xs text-ink-secondary mt-1.5">{hint}</p>}
      {error && (
        <p id={errorId} role="alert" className="text-xs font-medium text-semantic-error mt-1.5">
          {error}
        </p>
      )}
    </div>
  );
});

export const Select = React.forwardRef(function Select(
  { label, error, hint, id, children, className = '', required, ...props },
  ref
) {
  const autoId = useId();
  const inputId = id || autoId;
  const errorId = `${inputId}-error`;

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="block text-sm font-semibold text-ink-main mb-1.5">
          {label}
          {required && (
            <span className="text-semantic-error ml-1" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      <select
        ref={ref}
        id={inputId}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border bg-white text-ink-main transition ${
          error ? 'border-semantic-error' : 'border-surface-border focus:border-primary'
        } ${className}`}
        {...props}
      >
        {children}
      </select>
      {hint && !error && <p className="text-xs text-ink-secondary mt-1.5">{hint}</p>}
      {error && (
        <p id={errorId} role="alert" className="text-xs font-medium text-semantic-error mt-1.5">
          {error}
        </p>
      )}
    </div>
  );
});

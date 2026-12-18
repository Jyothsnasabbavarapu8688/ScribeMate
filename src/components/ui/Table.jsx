import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export function Table({ columns, data, emptyMessage = 'No records found.', caption }) {
  return (
    <div className="w-full overflow-x-auto rounded-xl border border-surface-border bg-white">
      <table className="w-full text-left border-collapse">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead>
          <tr className="bg-surface-bg border-b border-surface-border">
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-ink-secondary whitespace-nowrap"
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-surface-border">
          {data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-10 text-center text-sm text-ink-secondary">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row, idx) => (
              <tr key={row.id || idx} className="hover:bg-slate-50/70 transition">
                {columns.map((col) => (
                  <td key={col.key} className="px-4 py-3.5 text-sm text-ink-main align-middle">
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;
  return (
    <nav aria-label="Table pagination" className="flex items-center justify-between gap-4 pt-4">
      <p className="text-sm text-ink-secondary">
        Page <span className="font-semibold text-ink-main">{page}</span> of{' '}
        <span className="font-semibold text-ink-main">{totalPages}</span>
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="Previous page"
          className="touch-target px-3 py-1.5 rounded-lg border border-surface-border bg-white text-sm font-medium text-ink-main disabled:opacity-40 hover:bg-slate-50 inline-flex items-center gap-1"
        >
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          <span>Prev</span>
        </button>
        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          aria-label="Next page"
          className="touch-target px-3 py-1.5 rounded-lg border border-surface-border bg-white text-sm font-medium text-ink-main disabled:opacity-40 hover:bg-slate-50 inline-flex items-center gap-1"
        >
          <span>Next</span>
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}

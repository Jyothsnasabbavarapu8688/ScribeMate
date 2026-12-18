import React from 'react';

const SLOT_STYLES = {
  available: 'bg-emerald-50 text-semantic-success border-emerald-200 hover:bg-emerald-100',
  booked: 'bg-blue-50 text-primary border-blue-200',
  unavailable: 'bg-slate-100 text-ink-muted border-slate-200 hover:bg-slate-200',
};

const SLOT_LABELS = {
  available: 'Available',
  booked: 'Booked',
  unavailable: 'Unavailable',
};

export default function CalendarView({ slots = [], onToggleSlot, interactive = false }) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-emerald-200 border border-emerald-400" aria-hidden="true" />
          Available
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-blue-200 border border-blue-400" aria-hidden="true" />
          Booked
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-slate-200 border border-slate-400" aria-hidden="true" />
          Unavailable
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {slots.map((slot) => {
          const isBooked = slot.status === 'booked';
          const canToggle = interactive && !isBooked;
          return (
            <div
              key={slot.id}
              className={`p-3.5 rounded-xl border transition ${SLOT_STYLES[slot.status] || SLOT_STYLES.unavailable}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-bold text-sm">{slot.dayLabel}</p>
                  <p className="text-xs opacity-90">{slot.timeRange}</p>
                  {slot.note && <p className="text-xs font-medium mt-1">{slot.note}</p>}
                </div>
                <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-white/80">
                  {SLOT_LABELS[slot.status]}
                </span>
              </div>
              {canToggle && (
                <button
                  type="button"
                  onClick={() => onToggleSlot?.(slot.id)}
                  className="mt-3 w-full text-xs font-semibold py-1.5 px-2.5 rounded-lg bg-white border border-current/20 hover:bg-slate-50 transition"
                >
                  Mark as {slot.status === 'available' ? 'Unavailable' : 'Available'}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

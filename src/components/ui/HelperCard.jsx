import React from 'react';
import { Languages, Clock, ShieldCheck, Lock, CheckCircle2, XCircle } from 'lucide-react';
import BookingStatus from './BookingStatus';
import Button from './Button';

export default function HelperCard({
  helper,
  backupHelper = null,
  roleLabel = 'Primary Helper',
  approvedDetails = '',
  contactVisible = false,
  isExamBooking = false,
  canConfirm = false,
  onConfirm,
  onDecline,
}) {
  if (!helper) return null;

  return (
    <article className="bg-white rounded-3xl border border-surface-border shadow-soft p-6 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3.5">
          {helper.photoUrl ? (
            <img
              src={helper.photoUrl}
              alt={`${helper.name} profile`}
              className="w-14 h-14 rounded-2xl object-cover border border-surface-border"
            />
          ) : (
            <div
              aria-hidden="true"
              className="w-14 h-14 rounded-2xl bg-primary text-white font-extrabold text-lg flex items-center justify-center shrink-0"
            >
              {helper.initials}
            </div>
          )}
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-primary">
              {roleLabel}
            </span>
            <h3 className="text-lg font-extrabold text-ink-main">{helper.name}</h3>
            <p className="text-xs text-ink-secondary">{helper.qualifications}</p>
          </div>
        </div>
        <BookingStatus status={helper.verificationStatus} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-ink-secondary">
        <div className="flex items-center gap-2">
          <Languages className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
          <span>Speaks: {helper.languages.join(', ')}</span>
        </div>
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
          <span>{helper.availabilitySummary}</span>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {helper.skills.map((skill) => (
          <span
            key={skill}
            className="px-3 py-1 rounded-full bg-surface-bg border border-surface-border text-xs font-semibold text-ink-main"
          >
            {skill}
          </span>
        ))}
      </div>

      {approvedDetails && (
        <div className="p-3.5 rounded-2xl bg-primary-50/70 border border-teal-200 text-xs text-ink-main flex items-start gap-2">
          <ShieldCheck className="w-4 h-4 text-primary shrink-0 mt-0.5" aria-hidden="true" />
          <span>{approvedDetails}</span>
        </div>
      )}

      {isExamBooking && (
        <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-950">
          Examination assistance requires the applicable examination authority&apos;s approval.
        </div>
      )}

      {backupHelper && (
        <div className="p-3.5 rounded-2xl bg-surface-bg border border-surface-border text-xs space-y-1">
          <p className="font-bold text-ink-main">
            Backup Helper (Permitted): {backupHelper.name}
          </p>
          <p className="text-ink-secondary">
            {backupHelper.qualifications} • Speaks {backupHelper.languages.join(', ')}
          </p>
        </div>
      )}

      <div className="flex items-center gap-2 text-xs text-ink-muted pt-1">
        <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>
          {contactVisible
            ? `Authorized Contact: ${helper.protectedContact?.phone}`
            : 'Personal phone & email stay hidden until your booking is confirmed.'}
        </span>
      </div>

      {canConfirm && (
        <div className="pt-3 border-t border-surface-border flex flex-wrap gap-3">
          <Button variant="primary" icon={CheckCircle2} onClick={onConfirm}>
            Confirm Helper
          </Button>
          <Button variant="outline" icon={XCircle} onClick={onDecline}>
            Choose Another Helper
          </Button>
        </div>
      )}
    </article>
  );
}

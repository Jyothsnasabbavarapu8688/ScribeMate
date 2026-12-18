import React from 'react';
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  XCircle,
  Search,
  ShieldCheck,
  Calendar,
  Activity,
  RefreshCw,
} from 'lucide-react';

const STATUS_MAP = {
  // Friendly Need Help & legacy request statuses
  'Booking Submitted': { style: 'bg-slate-100 text-slate-800 border-slate-300', icon: Clock },
  'Request Submitted': { style: 'bg-slate-100 text-slate-800 border-slate-300', icon: Clock },
  'Finding a Helper': { style: 'bg-blue-50 text-blue-800 border-blue-200', icon: Search },
  'Searching for Volunteers': { style: 'bg-blue-50 text-blue-800 border-blue-200', icon: Search },
  'Approval Pending': { style: 'bg-amber-50 text-amber-900 border-amber-300', icon: AlertTriangle },
  'Eligibility Review': { style: 'bg-amber-50 text-amber-800 border-amber-300', icon: ShieldCheck },
  'Approval Required': { style: 'bg-amber-50 text-amber-900 border-amber-300', icon: AlertTriangle },
  'Helper Confirmed': { style: 'bg-teal-50 text-teal-800 border-teal-300', icon: CheckCircle2 },
  'Volunteer Confirmed': { style: 'bg-teal-50 text-teal-800 border-teal-300', icon: CheckCircle2 },
  'Assistance Scheduled': { style: 'bg-emerald-50 text-primary border-teal-300', icon: Calendar },
  'In Progress': { style: 'bg-indigo-50 text-indigo-800 border-indigo-300', icon: Activity },
  Completed: { style: 'bg-emerald-50 text-semantic-success border-emerald-300', icon: CheckCircle2 },
  Cancelled: { style: 'bg-slate-100 text-slate-700 border-slate-300', icon: XCircle },
  Rejected: { style: 'bg-red-50 text-semantic-error border-red-300', icon: XCircle },
  'Replacement Pending': { style: 'bg-amber-50 text-amber-900 border-amber-300', icon: RefreshCw },
  Draft: { style: 'bg-slate-100 text-slate-700 border-slate-300', icon: Clock },

  // Verification / Permissions / Approvals
  Verified: { style: 'bg-emerald-50 text-semantic-success border-emerald-300', icon: CheckCircle2 },
  Approved: { style: 'bg-emerald-50 text-semantic-success border-emerald-300', icon: CheckCircle2 },
  Granted: { style: 'bg-emerald-50 text-semantic-success border-emerald-300', icon: CheckCircle2 },
  Active: { style: 'bg-emerald-50 text-semantic-success border-emerald-300', icon: CheckCircle2 },
  Pending: { style: 'bg-amber-50 text-amber-800 border-amber-300', icon: Clock },
  'Under Review': { style: 'bg-amber-50 text-amber-800 border-amber-300', icon: ShieldCheck },
  Unverified: { style: 'bg-slate-100 text-slate-700 border-slate-300', icon: AlertTriangle },
  Expired: { style: 'bg-slate-100 text-slate-700 border-slate-300', icon: Clock },
  Revoked: { style: 'bg-red-50 text-semantic-error border-red-300', icon: XCircle },
  Blocked: { style: 'bg-red-50 text-semantic-error border-red-300', icon: XCircle },
  Declined: { style: 'bg-red-50 text-semantic-error border-red-300', icon: XCircle },
  Resolved: { style: 'bg-emerald-50 text-semantic-success border-emerald-300', icon: CheckCircle2 },
  Open: { style: 'bg-red-50 text-semantic-error border-red-300', icon: AlertTriangle },
};

export default function StatusBadge({ status, className = '' }) {
  const cfg = STATUS_MAP[status] || {
    style: 'bg-slate-100 text-slate-800 border-slate-300',
    icon: Clock,
  };
  const Icon = cfg.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border whitespace-nowrap ${cfg.style} ${className}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}

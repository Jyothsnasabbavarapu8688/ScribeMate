import React, { useState, useMemo } from 'react';
import {
  ShieldCheck,
  MapPin,
  Languages,
  Clock,
  CheckCircle2,
  XCircle,
  Lock,
  Info,
  Search,
} from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/ui/StatusBadge';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import { Input, Select } from '../../components/ui/Input';

export default function SmartMatchingPanel({ canApprove = true }) {
  const { store, reviewMatch } = useAppData();
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [langFilter, setLangFilter] = useState('All');
  const [selectedVol, setSelectedVol] = useState(null);

  const enrichedMatches = useMemo(() => {
    return store.matches
      .map((m) => {
        const volunteer = store.volunteerProfiles.find((v) => v.id === m.volunteerId);
        const request = store.requests.find((r) => r.id === m.requestId);
        return { ...m, volunteer, request };
      })
      .filter((item) => item.volunteer && item.request)
      .filter((item) => {
        const q = searchTerm.trim().toLowerCase();
        const matchesQuery =
          !q ||
          item.volunteer.name.toLowerCase().includes(q) ||
          item.volunteer.skills.some((s) => s.toLowerCase().includes(q)) ||
          item.request.title.toLowerCase().includes(q);
        const matchesLang =
          langFilter === 'All' || item.volunteer.languages.includes(langFilter);
        return matchesQuery && matchesLang;
      });
  }, [store.matches, store.volunteerProfiles, store.requests, searchTerm, langFilter]);

  return (
    <div className="space-y-6">
      {/* Authority & Advisory Safeguard Notice */}
      <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 flex items-start gap-3 text-sm text-ink-main">
        <Info className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
        <div className="space-y-1">
          <p className="font-bold">
            Smart Volunteer Matching (Advisory Recommendations Only)
          </p>
          <p className="text-xs text-ink-secondary">
            Client-side matching explanations help you review candidates, but eligibility and final approvals are enforced by backend rules.{' '}
            <strong className="text-primary">
              Final examination scribe approval belongs to the examination authority.
            </strong>
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-surface-border p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
        <div className="flex-1">
          <Input
            label="Search proposed volunteers or requests"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Filter by volunteer name, skill, or request..."
          />
        </div>
        <div className="sm:w-52">
          <Select
            label="Language"
            value={langFilter}
            onChange={(e) => setLangFilter(e.target.value)}
          >
            <option value="All">All Languages</option>
            <option value="English">English</option>
            <option value="Telugu">Telugu</option>
            <option value="Hindi">Hindi</option>
          </Select>
        </div>
      </div>

      {/* Match Cards */}
      {enrichedMatches.length === 0 ? (
        <div className="bg-white rounded-2xl border border-surface-border p-10 text-center">
          <Search className="w-8 h-8 text-ink-muted mx-auto mb-2" aria-hidden="true" />
          <p className="font-bold text-ink-main">No matching volunteer proposals found</p>
          <p className="text-sm text-ink-secondary mt-1">Adjust your filters or submit a new assistance request.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {enrichedMatches.map(({ id, volunteer, request, advisoryNote, eligibilityReviewStatus, advisoryCriteria, status }) => {
            const isReviewed = status === 'Approved by User' || status === 'Declined';
            return (
              <div
                key={id}
                className="bg-white rounded-2xl border border-surface-border p-6 shadow-soft flex flex-col justify-between space-y-4"
              >
                <div className="space-y-4">
                  {/* Request Context */}
                  <div className="pb-3 border-b border-surface-border flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs">
                      <span className="font-bold text-primary">{request.id}</span>
                      <span className="text-ink-muted"> • </span>
                      <span className="font-semibold text-ink-main">{request.title}</span>
                    </div>
                    <StatusBadge status={status === 'Approved by User' ? 'Approved' : status === 'Declined' ? 'Declined' : 'Pending'} />
                  </div>

                  {/* Volunteer Header */}
                  <div className="flex items-start gap-4">
                    <div
                      aria-hidden="true"
                      className="w-12 h-12 rounded-2xl bg-primary text-white font-bold flex items-center justify-center shrink-0 text-base"
                    >
                      {volunteer.initials}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-bold text-ink-main">{volunteer.name}</h3>
                        <StatusBadge status={volunteer.verificationStatus} />
                      </div>
                      <p className="text-xs text-ink-secondary mt-1">{volunteer.qualifications}</p>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-ink-secondary">
                    <div className="flex items-center gap-1.5">
                      <Languages className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                      <span>{volunteer.languages.join(', ')}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                      <span>Approx. {volunteer.approxDistanceKm} km away</span>
                    </div>
                    <div className="flex items-center gap-1.5 sm:col-span-2">
                      <Clock className="w-4 h-4 text-secondary shrink-0" aria-hidden="true" />
                      <span>{volunteer.availabilitySummary}</span>
                    </div>
                  </div>

                  {/* Skills */}
                  <div className="flex flex-wrap gap-1.5">
                    {volunteer.skills.map((skill) => (
                      <span
                        key={skill}
                        className="px-2.5 py-1 rounded-lg bg-surface-bg border border-surface-border text-xs font-medium text-ink-main"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>

                  {/* Match Explanation & Eligibility */}
                  <div className="p-3.5 rounded-xl bg-surface-bg border border-surface-border space-y-1.5 text-xs">
                    <p className="font-bold text-ink-main">Advisory Match Explanation</p>
                    <p className="text-ink-secondary">{advisoryNote}</p>
                    <p className="font-semibold text-secondary pt-1">
                      Eligibility Review: {eligibilityReviewStatus}
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {advisoryCriteria?.map((c) => (
                        <span key={c} className="px-2 py-0.5 rounded bg-white border border-surface-border text-[11px]">
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Exam Mode Safeguard */}
                  {request.isExamRequest && request.examDetails && (
                    <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 space-y-1">
                      <p className="font-bold">
                        Mode: {request.examDetails.scribeMode} • Institution Status: {request.examDetails.institutionApprovalStatus}
                      </p>
                      <p>Final examination scribe approval belongs to the examination authority.</p>
                    </div>
                  )}

                  {/* Privacy Masking */}
                  <div className="flex items-center gap-2 text-xs text-ink-muted">
                    <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {request.authorizedContactVisible
                        ? `Authorized contact: ${volunteer.protectedContact.phone}`
                        : 'Volunteer phone & email remain hidden until backend authorizes confirmed access.'}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-3 border-t border-surface-border flex flex-wrap items-center justify-between gap-2">
                  <Button size="sm" variant="outline" onClick={() => setSelectedVol({ volunteer, request })}>
                    View Profile
                  </Button>

                  {canApprove && !isReviewed && (
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        icon={XCircle}
                        onClick={() => reviewMatch(id, 'decline', user?.name || 'User')}
                      >
                        Decline
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        icon={CheckCircle2}
                        onClick={() => reviewMatch(id, 'approve', user?.name || 'User')}
                      >
                        Approve Match
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Profile Modal */}
      <Modal
        isOpen={Boolean(selectedVol)}
        onClose={() => setSelectedVol(null)}
        title={selectedVol ? `${selectedVol.volunteer.name} — Volunteer Profile` : ''}
        footer={
          <Button variant="outline" onClick={() => setSelectedVol(null)}>
            Close
          </Button>
        }
      >
        {selectedVol && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center gap-3">
              <StatusBadge status={selectedVol.volunteer.verificationStatus} />
              <span className="text-xs text-ink-secondary">
                {selectedVol.volunteer.completedCount} completed sessions (Demo)
              </span>
            </div>
            <div>
              <p className="font-bold text-ink-main">Qualifications</p>
              <p className="text-ink-secondary">{selectedVol.volunteer.qualifications}</p>
            </div>
            <div>
              <p className="font-bold text-ink-main">Service Areas</p>
              <p className="text-ink-secondary">{selectedVol.volunteer.serviceLocations.join(' • ')}</p>
            </div>
            <div>
              <p className="font-bold text-ink-main">Completed Training</p>
              <ul className="list-disc pl-5 text-ink-secondary">
                {selectedVol.volunteer.trainingCompleted.map((tr) => (
                  <li key={tr}>{tr}</li>
                ))}
              </ul>
            </div>
            <div className="p-3 rounded-xl bg-surface-bg border border-surface-border text-xs text-ink-secondary flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
              <span>
                {selectedVol.request.authorizedContactVisible
                  ? `Authorized Contact: ${selectedVol.volunteer.protectedContact.email} | ${selectedVol.volunteer.protectedContact.phone}`
                  : 'Contact details are masked until backend confirmation is complete.'}
              </span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

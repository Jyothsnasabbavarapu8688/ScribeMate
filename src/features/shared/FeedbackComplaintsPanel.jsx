import React, { useState } from 'react';
import { Star, ShieldAlert, MessageSquare } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import StatusBadge from '../../components/ui/StatusBadge';
import { Input, Select, Textarea } from '../../components/ui/Input';

export default function FeedbackComplaintsPanel() {
  const { store, addFeedback } = useAppData();
  const { user } = useAuth();

  const [form, setForm] = useState({
    type: 'Feedback',
    requestId: store.requests[0]?.id || '',
    rating: 5,
    subject: '',
    details: '',
  });
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState(false);
  const [error, setError] = useState('');

  const handleTriggerConfirm = (e) => {
    e.preventDefault();
    if (!form.subject.trim() || !form.details.trim()) {
      setError('Please enter a subject and details.');
      return;
    }
    setError('');
    setConfirmOpen(true);
  };

  const handleConfirmSubmit = () => {
    addFeedback({
      ...form,
      submittedBy: user?.name || 'User',
    });
    setConfirmOpen(false);
    setSubmittedNotice(true);
    setForm((p) => ({ ...p, subject: '', details: '' }));
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white rounded-2xl border border-surface-border p-6 shadow-soft space-y-4">
          <div className="flex items-center gap-2 text-primary font-bold text-sm">
            <MessageSquare className="w-4 h-4" aria-hidden="true" />
            <span>Submit Feedback or Report an Issue</span>
          </div>
          <p className="text-xs text-ink-secondary">
            Feedback and conduct reports are reviewed confidentially by authorized safeguarding administrators. Your contact info is protected per our privacy policy.
          </p>

          {error && (
            <p role="alert" className="text-xs font-semibold text-semantic-error">
              {error}
            </p>
          )}
          {submittedNotice && (
            <div role="status" className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-semantic-success">
              Submitted successfully in Demo Mode. You can track its status on the right.
            </div>
          )}

          <form onSubmit={handleTriggerConfirm} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Select
                label="Submission Type"
                value={form.type}
                onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}
              >
                <option value="Feedback">Rate Completed Assistance</option>
                <option value="Complaint">Raise a Complaint</option>
                <option value="Behavior Report">Report Inappropriate Behavior</option>
              </Select>
              <Select
                label="Related Request"
                value={form.requestId}
                onChange={(e) => setForm((p) => ({ ...p, requestId: e.target.value }))}
              >
                {store.requests.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.id} — {r.category}
                  </option>
                ))}
              </Select>
            </div>

            {form.type === 'Feedback' && (
              <div>
                <span className="block text-sm font-semibold text-ink-main mb-1.5">
                  Session Rating
                </span>
                <div className="flex items-center gap-2" role="group" aria-label="Star rating">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, rating: star }))}
                      aria-label={`${star} out of 5 stars`}
                      className={`touch-target p-2 rounded-lg border ${
                        form.rating >= star
                          ? 'bg-amber-50 border-amber-300 text-amber-600'
                          : 'bg-white border-surface-border text-slate-300'
                      }`}
                    >
                      <Star className="w-5 h-5 fill-current" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            <Input
              label="Subject"
              required
              value={form.subject}
              onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))}
              placeholder="Brief summary..."
            />
            <Textarea
              label="Details"
              required
              rows={4}
              value={form.details}
              onChange={(e) => setForm((p) => ({ ...p, details: e.target.value }))}
              placeholder="Share constructive feedback or describe the concern..."
            />
            <Button
              type="submit"
              variant={form.type === 'Feedback' ? 'primary' : 'danger'}
              icon={form.type === 'Feedback' ? MessageSquare : ShieldAlert}
            >
              Review & Submit
            </Button>
          </form>
        </div>

        {/* Status Tracker */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-surface-border p-6 shadow-soft space-y-4">
          <h3 className="text-lg font-bold text-ink-main">Submitted Feedback & Complaint Status</h3>
          <div className="space-y-3">
            {store.feedback.map((item) => (
              <div key={item.id} className="p-4 rounded-xl bg-surface-bg border border-surface-border space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-primary">
                    {item.id} • {item.type}
                  </span>
                  <StatusBadge status={item.status} />
                </div>
                <p className="font-bold text-sm text-ink-main">{item.subject}</p>
                <p className="text-xs text-ink-secondary">{item.details}</p>
                <p className="text-[11px] text-ink-muted">
                  Request: {item.requestId} • Logged: {item.createdAt}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Modal
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title={`Confirm ${form.type} Submission`}
        footer={
          <>
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              Edit
            </Button>
            <Button variant={form.type === 'Feedback' ? 'primary' : 'danger'} onClick={handleConfirmSubmit}>
              Confirm Submission
            </Button>
          </>
        }
      >
        <p className="text-sm text-ink-secondary">
          Are you sure you want to submit this <strong>{form.type}</strong> regarding request{' '}
          <strong>{form.requestId}</strong>? Access is restricted to authorized safeguarding reviewers.
        </p>
      </Modal>
    </div>
  );
}

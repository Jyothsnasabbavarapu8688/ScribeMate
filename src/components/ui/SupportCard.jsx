import React, { useState } from 'react';
import {
  HelpCircle,
  PhoneCall,
  ChevronDown,
  ShieldAlert,
  Users,
  MessageSquareWarning,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import Button from './Button';
import { Input, Textarea } from './Input';
import BookingStatus from './BookingStatus';

const SUPPORT_FAQS = [
  {
    q: 'How do I book help without typing?',
    a: 'Click Book Assistance, pick the help you need, tap your date, time, and place options, and confirm. You can also use Voice Booking to speak your choices.',
  },
  {
    q: 'When will I see my helper’s phone number?',
    a: 'To protect everyone’s privacy, phone numbers stay hidden until your booking is approved and your helper is confirmed.',
  },
  {
    q: 'Can my family member book on my behalf?',
    a: 'Yes. Under Family & Caregiver, you can grant or revoke permission for a trusted family member anytime.',
  },
];

export default function SupportCard({ onOpenCaregiverTab }) {
  const { user, updateCurrentUser } = useAuth();
  const { store, addFeedback, pushNotification, updateConsentStatus } = useAppData();

  const [openFaq, setOpenFaq] = useState(0);
  const [trustedName, setTrustedName] = useState(user?.emergencyContact?.name || 'Ramesh Rao (Father)');
  const [trustedPhone, setTrustedPhone] = useState(user?.emergencyContact?.phone || '+91 90000 00199');
  const [trustedSaved, setTrustedSaved] = useState(false);

  const [supportMessage, setSupportMessage] = useState('');
  const [problemSubject, setProblemSubject] = useState('');
  const [problemDetails, setProblemDetails] = useState('');
  const [supportSent, setSupportSent] = useState(false);
  const [problemSent, setProblemSent] = useState(false);

  const handleSaveTrusted = (e) => {
    e.preventDefault();
    if (!trustedName.trim() || !trustedPhone.trim()) return;
    updateCurrentUser({
      emergencyContact: { name: trustedName.trim(), phone: trustedPhone.trim() },
    });
    pushNotification(
      'Trusted Contact',
      'Trusted Contact Updated',
      `${trustedName.trim()} is saved as your Trusted Contact for planned visits.`
    );
    setTrustedSaved(true);
  };

  const handleSendSupport = (e) => {
    e.preventDefault();
    if (!supportMessage.trim()) return;
    pushNotification('Support', 'Support Message Received (Demo)', supportMessage.trim());
    setSupportMessage('');
    setSupportSent(true);
  };

  const handleReportProblem = (e) => {
    e.preventDefault();
    if (!problemSubject.trim() || !problemDetails.trim()) return;
    addFeedback({
      type: 'Complaint',
      requestId: store.requests[0]?.id || 'General',
      subject: problemSubject.trim(),
      details: problemDetails.trim(),
      submittedBy: user?.name || 'Need Help User',
    });
    setProblemSubject('');
    setProblemDetails('');
    setProblemSent(true);
  };

  return (
    <div className="space-y-6">
      {/* Clear distinction from emergency services */}
      <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-3 text-sm text-amber-950">
        <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <p className="font-bold">Planned Assistance Support — Not an Emergency Service</p>
          <p className="text-xs mt-0.5">
            ScribeMate arranges scheduled helpers for exams, reading, forms, and hospital visits. For urgent medical or safety emergencies, always call local emergency services (112 / 108) directly.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Trusted Contact Management */}
        <div className="bg-white rounded-3xl border border-surface-border shadow-soft p-6 space-y-4">
          <div className="flex items-center gap-2 text-primary font-extrabold text-base">
            <PhoneCall className="w-5 h-5" aria-hidden="true" />
            <h3>Trusted Contact</h3>
          </div>
          <p className="text-sm text-ink-secondary">
            Save a trusted family member or friend who can receive planned assistance visit reminders.
          </p>
          <form onSubmit={handleSaveTrusted} className="space-y-3">
            <Input
              label="Trusted Contact Name"
              value={trustedName}
              onChange={(e) => setTrustedName(e.target.value)}
            />
            <Input
              label="Phone Number"
              value={trustedPhone}
              onChange={(e) => setTrustedPhone(e.target.value)}
            />
            {trustedSaved && (
              <p role="status" className="text-xs font-semibold text-semantic-success flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> Trusted Contact saved.
              </p>
            )}
            <Button type="submit" variant="primary">
              Save Trusted Contact
            </Button>
          </form>
        </div>

        {/* Family & Caregiver Assistance */}
        <div className="bg-white rounded-3xl border border-surface-border shadow-soft p-6 space-y-4">
          <div className="flex items-center gap-2 text-primary font-extrabold text-base">
            <Users className="w-5 h-5" aria-hidden="true" />
            <h3>Family &amp; Caregiver Access</h3>
          </div>
          <p className="text-sm text-ink-secondary">
            Control who can create or manage bookings on your behalf.
          </p>
          <div className="space-y-2.5">
            {store.consents.slice(0, 2).map((c) => (
              <div
                key={c.id}
                className="p-3.5 rounded-2xl bg-surface-bg border border-surface-border flex flex-wrap items-center justify-between gap-2"
              >
                <div>
                  <p className="font-bold text-sm text-ink-main">{c.relationship}</p>
                  <p className="text-xs text-ink-secondary">{c.scope.join(' • ')}</p>
                </div>
                <div className="flex items-center gap-2">
                  <BookingStatus status={c.permissionStatus} />
                  {c.permissionStatus === 'Pending' && (
                    <Button size="sm" onClick={() => updateConsentStatus(c.id, 'Granted')}>
                      Allow
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
          {onOpenCaregiverTab && (
            <Button variant="outline" onClick={onOpenCaregiverTab}>
              Manage All Permissions
            </Button>
          )}
        </div>
      </div>

      {/* Contact Support & Report a Problem */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl border border-surface-border shadow-soft p-6 space-y-4">
          <div className="flex items-center gap-2 text-primary font-extrabold text-base">
            <HelpCircle className="w-5 h-5" aria-hidden="true" />
            <h3>Contact Support</h3>
          </div>
          <form onSubmit={handleSendSupport} className="space-y-3">
            <Textarea
              label="Ask a question or request booking help"
              rows={3}
              value={supportMessage}
              onChange={(e) => setSupportMessage(e.target.value)}
              placeholder="Tell us how our support team can help you..."
            />
            {supportSent && (
              <p role="status" className="text-xs font-semibold text-semantic-success">
                Support message logged (Demo Mode).
              </p>
            )}
            <Button type="submit">Send to Support</Button>
          </form>
        </div>

        <div className="bg-white rounded-3xl border border-surface-border shadow-soft p-6 space-y-4">
          <div className="flex items-center gap-2 text-semantic-error font-extrabold text-base">
            <MessageSquareWarning className="w-5 h-5" aria-hidden="true" />
            <h3>Report a Problem</h3>
          </div>
          <form onSubmit={handleReportProblem} className="space-y-3">
            <Input
              label="Problem Summary"
              value={problemSubject}
              onChange={(e) => setProblemSubject(e.target.value)}
              placeholder="e.g., Helper did not arrive on time"
            />
            <Textarea
              label="What happened?"
              rows={2}
              value={problemDetails}
              onChange={(e) => setProblemDetails(e.target.value)}
              placeholder="Share details so our team can review..."
            />
            {problemSent && (
              <p role="status" className="text-xs font-semibold text-semantic-success">
                Report submitted for review (Demo Mode).
              </p>
            )}
            <Button type="submit" variant="danger">
              Submit Report
            </Button>
          </form>
        </div>
      </div>

      {/* Frequently Asked Questions */}
      <div className="bg-white rounded-3xl border border-surface-border shadow-soft p-6 space-y-3">
        <h3 className="text-lg font-extrabold text-ink-main">Frequently Asked Questions</h3>
        {SUPPORT_FAQS.map((item, idx) => {
          const isOpen = openFaq === idx;
          return (
            <div key={idx} className="rounded-2xl border border-surface-border bg-surface-bg overflow-hidden">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                className="w-full min-h-[48px] px-4 py-3 text-left flex items-center justify-between gap-3 font-bold text-sm text-ink-main"
              >
                <span>{item.q}</span>
                <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
              </button>
              {isOpen && <p className="px-4 pb-3.5 text-sm text-ink-secondary">{item.a}</p>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

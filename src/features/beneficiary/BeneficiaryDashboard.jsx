import React, { useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Home,
  PlusCircle,
  CalendarCheck,
  LifeBuoy,
  User,
  Bell,
  LogOut,
  Accessibility,
  Mic,
  Eye,
  Accessibility as MobilityIcon,
  CheckCircle2,
  XCircle,
  Clock,
  MapPin,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { useAccessibility } from '../../context/AccessibilityContext';
import { ScribeMateLogo } from '../../components/layout/Navbar';
import BottomNavigation from '../../components/layout/BottomNavigation';
import Button from '../../components/ui/Button';
import AssistanceCard from '../../components/ui/AssistanceCard';
import HelperCard from '../../components/ui/HelperCard';
import BookingStatus from '../../components/ui/BookingStatus';
import SupportCard from '../../components/ui/SupportCard';
import Modal from '../../components/ui/Modal';
import { Input, Textarea } from '../../components/ui/Input';
import BookingWizard from './BookingWizard';
import VoiceCommandBar from './VoiceCommandBar';
import DisabilityCertificateUpload from './DisabilityCertificateUpload';
import NotificationsPanel from '../shared/NotificationsPanel';
import { ASSISTANCE_CATEGORIES, DISABILITY_CATEGORIES } from './disabilityConfig';

const DESKTOP_TABS = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'book', label: 'Book Assistance', icon: PlusCircle },
  { id: 'bookings', label: 'My Bookings', icon: CalendarCheck },
  { id: 'support', label: 'Help & Support', icon: LifeBuoy },
  { id: 'profile', label: 'My Profile', icon: User },
];

export default function BeneficiaryDashboard() {
  const { user, updateCurrentUser, logout, isDemoMode } = useAuth();
  const { store, updateRequest, reviewMatch, pushNotification, resetAllDemoData } = useAppData();
  const { setPanelOpen, speakText, announce, updateSetting } = useAccessibility();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('home');
  const [preselectedCategory, setPreselectedCategory] = useState(null);
  const [selectedBookingId, setSelectedBookingId] = useState(store.requests[0]?.id || null);
  const [editingDraft, setEditingDraft] = useState(null);

  const [showDisabilitySelector, setShowDisabilitySelector] = useState(!user?.disabilityCategory);
  const [voiceModeEnabled, setVoiceModeEnabled] = useState(Boolean(user?.voiceCommandEnabled));
  const [wizardStepPrompt, setWizardStepPrompt] = useState('');
  const [voiceCommandSignal, setVoiceCommandSignal] = useState(null);

  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelReason, setCancelReason] = useState('');

  const [profileName, setProfileName] = useState(user?.name || '');
  const [profileCity, setProfileCity] = useState(user?.city || 'Hyderabad');
  const [savedMsg, setSavedMsg] = useState(false);

  const allBookings = store.requests;
  const activeBookings = allBookings.filter(
    (r) => !['Completed', 'Cancelled', 'Rejected', 'Draft'].includes(r.status)
  );
  const pastBookings = allBookings.filter((r) =>
    ['Completed', 'Cancelled', 'Rejected'].includes(r.status)
  );
  const unreadNotifs = store.notifications.filter((n) => !n.read).length;

  const selectedBooking = allBookings.find((r) => r.id === selectedBookingId) || allBookings[0];
  const primaryHelper = store.volunteerProfiles.find(
    (v) => v.id === selectedBooking?.primaryVolunteerId
  );
  const backupHelper = store.volunteerProfiles.find(
    (v) => v.id === selectedBooking?.backupVolunteerId
  );

  // Proposed matches for selected booking or overall
  const proposedMatches = store.matches
    .map((m) => ({
      ...m,
      helper: store.volunteerProfiles.find((v) => v.id === m.volunteerId),
      booking: store.requests.find((r) => r.id === m.requestId),
    }))
    .filter((m) => m.helper && m.booking && m.status !== 'Declined');

  const selectedDisabilityObj = DISABILITY_CATEGORIES.find(
    (d) => d.id === user?.disabilityCategory
  );

  const handleSelectDisability = (cat) => {
    const enableVoice = cat.enablesVoiceByDefault;
    updateCurrentUser({
      disabilityCategory: cat.id,
      disabilityLabel: cat.title,
      defaultA11y: cat.defaultA11y,
      voiceCommandEnabled: enableVoice,
    });
    setVoiceModeEnabled(enableVoice);
    setShowDisabilitySelector(false);
    const msg = `${cat.title} selected. ${
      enableVoice
        ? 'Voice Command Mode is now active. Say New Request or Book Assistance to start.'
        : 'Simple option-only booking is ready.'
    }`;
    announce(msg);
    if (enableVoice) speakText(msg);
  };

  const startBookingWithCategory = (categoryId) => {
    setEditingDraft(null);
    setPreselectedCategory(categoryId || null);
    setActiveTab('book');
  };

  const handleConfirmCancel = () => {
    if (!cancelTarget) return;
    updateRequest(
      cancelTarget.id,
      (prev) => ({
        ...prev,
        status: 'Cancelled',
        history: [
          ...prev.history,
          {
            status: 'Cancelled',
            timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
            note: cancelReason.trim() || 'Cancelled by user.',
          },
        ],
      }),
      {
        actor: user?.name || 'Need Help User',
        role: 'beneficiary',
        action: 'BOOKING_CANCELLED',
        note: cancelReason.trim() || 'Cancelled by user',
      }
    );
    pushNotification('Cancellation Alert', `Booking ${cancelTarget.id} Cancelled`, 'No helper will visit.');
    setCancelTarget(null);
    setCancelReason('');
  };

  const handleVoiceCommand = useCallback(
    (phrase) => {
      if (phrase.includes('new request') || phrase.includes('book')) {
        setActiveTab('book');
        return 'Opened Book Assistance.';
      }
      if (phrase.includes('my requests') || phrase.includes('bookings') || phrase.includes('status')) {
        setActiveTab('bookings');
        return 'Opened My Bookings.';
      }
      if (phrase.includes('support') || phrase.includes('help')) {
        setActiveTab('support');
        return 'Opened Help and Support.';
      }
      if (phrase.includes('profile')) {
        setActiveTab('profile');
        return 'Opened My Profile.';
      }
      if (phrase.includes('home') || phrase.includes('overview')) {
        setActiveTab('home');
        return 'Returned to Home.';
      }
      if (phrase.includes('telugu')) {
        updateSetting('language', 'te');
      } else if (phrase.includes('hindi')) {
        updateSetting('language', 'hi');
      } else if (phrase.includes('english')) {
        updateSetting('language', 'en');
      }

      if (activeTab === 'book') {
        setVoiceCommandSignal({ phrase, id: Date.now() });
        return `Applied command "${phrase}".`;
      }

      if (phrase.includes('blind') || phrase.includes('visual')) {
        handleSelectDisability(DISABILITY_CATEGORIES[0]);
        return 'Selected Visual Impairment and enabled Voice Command Mode.';
      }
      if (phrase.includes('handicap') || phrase.includes('physical')) {
        handleSelectDisability(DISABILITY_CATEGORIES[1]);
        return 'Selected Physical Disability support.';
      }

      return `Heard "${phrase}". Say Book Assistance, My Bookings, or Help and Support.`;
    },
    [activeTab, updateSetting]
  );

  const currentVoiceSummary =
    activeTab === 'book' && wizardStepPrompt
      ? wizardStepPrompt
      : `Hello ${user?.name || 'Friend'}. Welcome to My Assistance. You have ${activeBookings.length} upcoming bookings. Say Book Assistance to request help, or My Bookings to check status.`;

  return (
    <div className="min-h-screen bg-surface-bg flex flex-col pb-24 lg:pb-10">
      {isDemoMode && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-1 text-center text-xs font-medium text-amber-900">
          Demo Mode Active — Using synthetic demo data. Approvals and notifications are simulated.
        </div>
      )}

      {/* Clean, Elderly-Friendly Desktop & Mobile Top Navigation */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-surface-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <ScribeMateLogo />
            <span className="hidden sm:inline-flex items-center px-3 py-1 rounded-full text-xs font-extrabold bg-primary-50 text-primary border border-teal-200">
              My Assistance
            </span>
          </div>

          {/* Desktop 5-Link Navigation */}
          <nav aria-label="My Assistance navigation" className="hidden lg:flex items-center gap-1">
            {DESKTOP_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`min-h-[48px] px-3.5 py-2 rounded-xl text-sm font-bold inline-flex items-center gap-2 transition ${
                    isActive
                      ? 'bg-primary text-white shadow-xs'
                      : 'text-ink-secondary hover:bg-surface-cream hover:text-ink-main'
                  }`}
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPanelOpen(true)}
              aria-label="Open accessibility settings"
              className="touch-target px-3 py-2 rounded-xl border border-surface-border bg-white text-ink-main hover:bg-slate-50 inline-flex items-center gap-1.5 text-xs font-bold"
            >
              <Accessibility className="w-4 h-4 text-primary" aria-hidden="true" />
              <span className="hidden sm:inline">Accessibility</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('support')}
              aria-label={`Notifications (${unreadNotifs} unread)`}
              className="relative touch-target px-2.5 py-2 rounded-xl border border-surface-border bg-white text-ink-main hover:bg-slate-50 inline-flex items-center justify-center"
            >
              <Bell className="w-4 h-4" aria-hidden="true" />
              {unreadNotifs > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-semantic-error text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadNotifs}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/');
              }}
              aria-label="Sign out"
              className="touch-target px-3 py-2 rounded-xl border border-surface-border text-ink-secondary hover:text-semantic-error hover:bg-red-50 inline-flex items-center gap-1.5 text-xs font-bold"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main id="main-content" className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Voice Command Controller */}
        <VoiceCommandBar
          enabled={voiceModeEnabled}
          onToggle={(next) => {
            setVoiceModeEnabled(next);
            updateCurrentUser({ voiceCommandEnabled: next });
          }}
          onCommand={handleVoiceCommand}
          currentPromptText={currentVoiceSummary}
        />

        {/* Post-Login Disability / Support Category Question */}
        {showDisabilitySelector && (
          <section
            aria-labelledby="disability-setup-heading"
            className="bg-white rounded-3xl border-2 border-primary p-6 sm:p-7 shadow-card space-y-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-primary-50 text-primary mb-2">
                  Need Help Setup • Personalize Your Experience
                </span>
                <h2 id="disability-setup-heading" className="text-xl sm:text-2xl font-extrabold text-ink-main">
                  Which type of disability or support category applies to you?
                </h2>
                <p className="text-sm text-ink-secondary mt-1">
                  Tap an option below. For blind users, Voice Command Control turns on automatically.
                </p>
              </div>
              {user?.disabilityCategory && (
                <Button size="sm" variant="outline" onClick={() => setShowDisabilitySelector(false)}>
                  Close
                </Button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {DISABILITY_CATEGORIES.map((cat) => {
                const isSelected = user?.disabilityCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleSelectDisability(cat)}
                    aria-pressed={isSelected}
                    className={`min-h-[56px] p-4 rounded-2xl border text-left transition flex items-start gap-3.5 ${
                      isSelected
                        ? 'border-primary bg-primary-50 ring-2 ring-primary-light'
                        : 'border-surface-border bg-surface-bg hover:border-primary hover:bg-primary-50/40'
                    }`}
                  >
                    <div className="w-11 h-11 rounded-2xl bg-white border border-surface-border text-primary flex items-center justify-center shrink-0">
                      {cat.enablesVoiceByDefault ? (
                        <Eye className="w-5 h-5" aria-hidden="true" />
                      ) : (
                        <MobilityIcon className="w-5 h-5" aria-hidden="true" />
                      )}
                    </div>
                    <div>
                      <p className="font-extrabold text-sm sm:text-base text-ink-main">{cat.title}</p>
                      <p className="text-xs text-ink-secondary mt-0.5">{cat.description}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* HOME VIEW */}
        {activeTab === 'home' && (
          <div className="space-y-8">
            {/* Personalized Greeting Hero */}
            <section className="bg-white rounded-3xl border border-surface-border shadow-soft p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-2">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-surface-cream text-ink-secondary">
                  Need Help • My Assistance
                </span>
                <h1 className="text-3xl sm:text-4xl font-extrabold text-ink-main tracking-tight">
                  Hello, {user?.name || 'Friend'}!
                </h1>
                <p className="text-lg text-ink-secondary">
                  How can we help you today? Find the right person to help you.
                </p>
                {selectedDisabilityObj && (
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-primary-50 text-primary">
                      Support Mode: {selectedDisabilityObj.shortLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowDisabilitySelector(true)}
                      className="text-xs font-bold text-primary hover:underline"
                    >
                      Change Support Type
                    </button>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-3">
                <Button
                  size="lg"
                  icon={PlusCircle}
                  onClick={() => startBookingWithCategory(null)}
                >
                  Book Assistance
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  icon={Mic}
                  onClick={() => {
                    setVoiceModeEnabled(true);
                    updateCurrentUser({ voiceCommandEnabled: true });
                    startBookingWithCategory(null);
                  }}
                >
                  Voice Booking
                </Button>
              </div>
            </section>

            {/* Choose the help you need */}
            <section aria-labelledby="choose-help-heading" className="space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h2 id="choose-help-heading" className="text-2xl font-extrabold text-ink-main">
                    Choose the help you need
                  </h2>
                  <p className="text-sm text-ink-secondary">
                    Tap any card to start a simple 4-step booking.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {ASSISTANCE_CATEGORIES.map((cat) => (
                  <AssistanceCard
                    key={cat.id}
                    title={cat.title}
                    description={cat.shortDesc}
                    image={cat.image}
                    imageAlt={cat.imageAlt}
                    icon={cat.icon}
                    actionLabel="Book Assistance"
                    onSelect={() => startBookingWithCategory(cat.id)}
                  />
                ))}
              </div>
            </section>

            {/* Upcoming Bookings & Assigned Helper + Quick Support */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-white rounded-3xl border border-surface-border shadow-soft p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-xl font-extrabold text-ink-main">My Bookings</h2>
                  <Button size="sm" variant="outline" onClick={() => setActiveTab('bookings')}>
                    View All Bookings
                  </Button>
                </div>

                {activeBookings.length === 0 ? (
                  <p className="text-sm text-ink-secondary py-6 text-center">
                    You have no active bookings right now. Tap &ldquo;Book Assistance&rdquo; to schedule help.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {activeBookings.slice(0, 3).map((b) => (
                      <div
                        key={b.id}
                        className="p-4 rounded-2xl bg-surface-bg border border-surface-border flex flex-wrap items-center justify-between gap-3"
                      >
                        <div>
                          <p className="text-xs font-bold text-primary">{b.category}</p>
                          <p className="font-extrabold text-base text-ink-main">{b.title}</p>
                          <p className="text-xs text-ink-secondary mt-0.5">
                            {b.date} at {b.time} • {b.location}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <BookingStatus status={b.status} />
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelectedBookingId(b.id);
                              setActiveTab('bookings');
                            }}
                          >
                            View
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="lg:col-span-5 space-y-5">
                {primaryHelper ? (
                  <HelperCard
                    helper={primaryHelper}
                    backupHelper={backupHelper}
                    roleLabel="Your Assigned Helper"
                    contactVisible={Boolean(selectedBooking?.authorizedContactVisible)}
                    isExamBooking={Boolean(selectedBooking?.isExamRequest)}
                    approvedDetails={`Assigned for ${selectedBooking?.title}`}
                  />
                ) : (
                  <div className="bg-white rounded-3xl border border-surface-border shadow-soft p-6 space-y-3">
                    <h3 className="text-lg font-extrabold text-ink-main">Find a Helper</h3>
                    <p className="text-sm text-ink-secondary">
                      Once you book assistance, verified helpers matching your language and location appear here for confirmation.
                    </p>
                    <Button variant="outline" onClick={() => setActiveTab('bookings')}>
                      View Proposed Helpers
                    </Button>
                  </div>
                )}

                <div className="bg-surface-cream rounded-3xl border border-surface-border p-6 space-y-3">
                  <h3 className="text-lg font-extrabold text-ink-main">Need Quick Support?</h3>
                  <p className="text-sm text-ink-secondary">
                    Manage your Trusted Contact, upload a disability certificate, or contact our team.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant="primary" onClick={() => setActiveTab('support')}>
                      Help &amp; Support
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setActiveTab('profile')}>
                      Upload Certificate
                    </Button>
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* BOOK ASSISTANCE VIEW */}
        {activeTab === 'book' && (
          <BookingWizard
            initialDraft={editingDraft}
            preselectedCategory={preselectedCategory}
            onStepPromptChange={setWizardStepPrompt}
            voiceCommandSignal={voiceCommandSignal}
            onComplete={(created) => {
              setEditingDraft(null);
              setPreselectedCategory(null);
              setSelectedBookingId(created.id);
              setActiveTab('bookings');
            }}
          />
        )}

        {/* MY BOOKINGS VIEW */}
        {activeTab === 'bookings' && (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-ink-main">
                  My Bookings
                </h1>
                <p className="text-sm text-ink-secondary mt-0.5">
                  View your booking status, confirm helpers, or review past assistance.
                </p>
              </div>
              <Button icon={PlusCircle} onClick={() => startBookingWithCategory(null)}>
                Book Assistance
              </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Bookings List */}
              <div className="lg:col-span-5 space-y-5">
                <div className="space-y-2.5">
                  <h2 className="text-sm font-extrabold uppercase tracking-wider text-ink-muted">
                    Upcoming &amp; Active ({activeBookings.length})
                  </h2>
                  {allBookings.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setSelectedBookingId(b.id)}
                      className={`w-full text-left p-4 rounded-2xl border transition space-y-1.5 ${
                        selectedBooking?.id === b.id
                          ? 'bg-white border-primary ring-2 ring-primary-light shadow-soft'
                          : 'bg-white border-surface-border hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-primary">{b.id}</span>
                        <BookingStatus status={b.status} />
                      </div>
                      <p className="font-extrabold text-sm text-ink-main">{b.title}</p>
                      <p className="text-xs text-ink-secondary">
                        {b.date} at {b.time} • {b.category}
                      </p>
                    </button>
                  ))}
                </div>

                {pastBookings.length > 0 && (
                  <p className="text-xs text-ink-muted">
                    Past Assistance included above: {pastBookings.length} completed/closed booking(s).
                  </p>
                )}
              </div>

              {/* Selected Booking Detail + Timeline + Helper */}
              <div className="lg:col-span-7 space-y-6">
                {selectedBooking && (
                  <>
                    <div className="bg-white rounded-3xl border border-surface-border shadow-soft p-6 space-y-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <span className="text-xs font-bold text-primary">
                            {selectedBooking.id} • {selectedBooking.category}
                          </span>
                          <h2 className="text-xl font-extrabold text-ink-main mt-0.5">
                            {selectedBooking.title}
                          </h2>
                          <p className="text-sm text-ink-secondary mt-1">
                            {selectedBooking.description}
                          </p>
                        </div>
                        <BookingStatus status={selectedBooking.status} />
                      </div>

                      <div className="flex flex-wrap gap-4 text-xs font-medium text-ink-secondary">
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="w-4 h-4 text-primary" />
                          {selectedBooking.date} at {selectedBooking.time} ({selectedBooking.durationHours} hrs)
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="w-4 h-4 text-primary" />
                          {selectedBooking.location}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2.5 pt-2 border-t border-surface-border">
                        {selectedBooking.status === 'Draft' && (
                          <Button
                            size="sm"
                            onClick={() => {
                              setEditingDraft(selectedBooking);
                              setActiveTab('book');
                            }}
                          >
                            Continue Draft
                          </Button>
                        )}
                        {!['Completed', 'Cancelled', 'Rejected'].includes(selectedBooking.status) && (
                          <Button
                            size="sm"
                            variant="danger"
                            icon={XCircle}
                            onClick={() => setCancelTarget(selectedBooking)}
                          >
                            Cancel Booking
                          </Button>
                        )}
                      </div>
                    </div>

                    {primaryHelper && (
                      <HelperCard
                        helper={primaryHelper}
                        backupHelper={backupHelper}
                        contactVisible={Boolean(selectedBooking.authorizedContactVisible)}
                        isExamBooking={Boolean(selectedBooking.isExamRequest)}
                        approvedDetails="Matched helper assigned for this booking."
                      />
                    )}
                  </>
                )}
              </div>
            </div>

            {/* Find a Helper (Proposed Helpers awaiting confirmation) */}
            {proposedMatches.length > 0 && (
              <section className="space-y-4 pt-4 border-t border-surface-border">
                <div>
                  <h2 className="text-xl font-extrabold text-ink-main">Find a Helper — Proposed Matches</h2>
                  <p className="text-sm text-ink-secondary">
                    Review verified helpers suggested for your bookings and confirm your choice.
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {proposedMatches.map((m) => (
                    <HelperCard
                      key={m.id}
                      helper={m.helper}
                      roleLabel={`Suggested for ${m.booking.title}`}
                      approvedDetails={m.advisoryNote}
                      contactVisible={Boolean(m.booking.authorizedContactVisible)}
                      isExamBooking={Boolean(m.booking.isExamRequest)}
                      canConfirm={m.status !== 'Approved by User'}
                      onConfirm={() => reviewMatch(m.id, 'approve', user?.name || 'Need Help User')}
                      onDecline={() => reviewMatch(m.id, 'decline', user?.name || 'Need Help User')}
                    />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {/* HELP & SUPPORT VIEW */}
        {activeTab === 'support' && (
          <div className="space-y-8">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-ink-main">Help &amp; Support</h1>
              <p className="text-sm text-ink-secondary mt-0.5">
                Trusted contacts, notifications, family permissions, and direct support.
              </p>
            </div>
            <NotificationsPanel />
            <SupportCard />
          </div>
        )}

        {/* MY PROFILE VIEW */}
        {activeTab === 'profile' && (
          <div className="space-y-6 max-w-3xl">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-ink-main">My Profile</h1>

            <div className="bg-white rounded-3xl border border-surface-border shadow-soft p-6 space-y-5">
              <div className="p-4 rounded-2xl bg-surface-bg border border-surface-border flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase text-ink-muted">My Support Category</p>
                  <p className="font-extrabold text-base text-ink-main mt-0.5">
                    {selectedDisabilityObj?.title || 'Not selected yet'}
                  </p>
                </div>
                <Button size="sm" variant="outline" onClick={() => setShowDisabilitySelector(true)}>
                  Change Option
                </Button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateCurrentUser({ name: profileName, city: profileCity });
                  setSavedMsg(true);
                }}
                className="space-y-4"
              >
                <Input label="Your Name" value={profileName} onChange={(e) => setProfileName(e.target.value)} />
                <Input label="City / Area" value={profileCity} onChange={(e) => setProfileCity(e.target.value)} />
                <Input label="Email" value={user?.email || ''} disabled />
                {savedMsg && (
                  <p role="status" className="text-xs font-semibold text-semantic-success flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> Profile updated.
                  </p>
                )}
                <Button type="submit">Save Profile</Button>
              </form>
            </div>

            <DisabilityCertificateUpload />

            <div className="bg-white rounded-3xl border border-surface-border shadow-soft p-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-extrabold text-base text-ink-main">Reset Demo Data</h2>
                <p className="text-xs text-ink-secondary">
                  Restore sample bookings and helper data back to defaults.
                </p>
              </div>
              <Button variant="outline" onClick={resetAllDemoData}>
                Reset Demo Data
              </Button>
            </div>
          </div>
        )}
      </main>

      {/* Fixed Mobile Bottom Navigation */}
      <BottomNavigation activeTab={activeTab} onSelectTab={setActiveTab} />

      {/* Cancel Booking Modal */}
      <Modal
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        title={cancelTarget ? `Cancel Booking ${cancelTarget.id}` : ''}
        footer={
          <>
            <Button variant="outline" onClick={() => setCancelTarget(null)}>
              Keep Booking
            </Button>
            <Button variant="danger" onClick={handleConfirmCancel}>
              Confirm Cancellation
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <p className="text-sm text-ink-secondary">
            Cancelling notifies your assigned helper so they do not travel unnecessarily.
          </p>
          <Textarea
            label="Reason (Optional)"
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            placeholder="e.g., Schedule changed..."
          />
        </div>
      </Modal>

      <div className="hidden lg:block max-w-6xl mx-auto px-6 pb-4 text-xs text-ink-muted">
        <Link to="/privacy" className="hover:underline">Privacy</Link> •{' '}
        <Link to="/accessibility-statement" className="hover:underline">Accessibility (WCAG 2.2 AA)</Link>
      </div>
    </div>
  );
}

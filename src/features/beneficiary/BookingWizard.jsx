import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Mic,
  MicOff,
  CheckCircle2,
  Save,
  ArrowLeft,
  ArrowRight,
  ShieldAlert,
  Volume2,
  ChevronDown,
  Edit3,
} from 'lucide-react';
import { useSpeechToText } from '../../hooks/useSpeech';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { useAccessibility } from '../../context/AccessibilityContext';
import Button from '../../components/ui/Button';
import AssistanceCard from '../../components/ui/AssistanceCard';
import BookingStatus from '../../components/ui/BookingStatus';
import { Input, Textarea } from '../../components/ui/Input';
import DisabilityCertificateUpload from './DisabilityCertificateUpload';
import {
  ASSISTANCE_CATEGORIES,
  TASK_PRESETS_BY_CATEGORY,
  TIME_SLOT_OPTIONS,
  DURATION_OPTIONS,
  VENUE_OPTIONS,
  ACCESSIBILITY_OPTION_CHIPS,
  EXAM_AUTHORITY_OPTIONS,
  EXAM_NAME_OPTIONS,
  EXAM_SUBJECT_OPTIONS,
  EXAM_QUALIFICATION_OPTIONS,
} from './disabilityConfig';

function getDateOffsetISO(daysAhead) {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().slice(0, 10);
}

const DATE_PRESETS = [
  { label: 'Tomorrow', value: getDateOffsetISO(1) },
  { label: 'In 2 Days', value: getDateOffsetISO(2) },
  { label: 'In 3 Days', value: getDateOffsetISO(3) },
  { label: 'Next Week', value: getDateOffsetISO(7) },
];

function normalizeCategory(cat) {
  if (!cat) return 'Exam Writing Assistance';
  const match = ASSISTANCE_CATEGORIES.find(
    (c) => c.id === cat || c.legacyAliases.includes(cat)
  );
  return match ? match.id : 'Exam Writing Assistance';
}

function buildDefaultForm(user, preselectedCategory) {
  const initialCat = normalizeCategory(preselectedCategory);
  const firstPreset = TASK_PRESETS_BY_CATEGORY[initialCat][0];
  return {
    category: initialCat,
    presetId: firstPreset.id,
    title: firstPreset.title,
    description: firstPreset.description,
    preferredLanguage: user?.preferredLanguage?.includes('Telugu') ? 'Telugu' : 'English',
    requiredSkills: firstPreset.skills,
    date: DATE_PRESETS[1].value,
    time: TIME_SLOT_OPTIONS[0],
    durationHours: 2,
    location: VENUE_OPTIONS[0],
    accessibilityRequirements: user?.defaultA11y || ['Slow Clear Reading'],
    authority: EXAM_AUTHORITY_OPTIONS[0],
    examName: EXAM_NAME_OPTIONS[0],
    subject: EXAM_SUBJECT_OPTIONS[0],
    requiredQualification: EXAM_QUALIFICATION_OPTIONS[0],
    scribeMode: 'Institution Panel Mode',
    supportingInfo: 'Standard authority verification documents',
    consentAccepted: false,
  };
}

export default function BookingWizard({
  initialDraft = null,
  preselectedCategory = null,
  beneficiaryOverride = null,
  onComplete,
  onStepPromptChange,
  voiceCommandSignal,
}) {
  const { createRequest, updateRequest } = useAppData();
  const { user } = useAuth();
  const { settings, announce, speakText } = useAccessibility();

  const [step, setStep] = useState(1);
  const [showCustomNote, setShowCustomNote] = useState(false);
  const [form, setForm] = useState(() => {
    const base = buildDefaultForm(user, preselectedCategory);
    if (!initialDraft) return base;
    const normCat = normalizeCategory(initialDraft.category);
    return {
      ...base,
      ...initialDraft,
      category: normCat,
      requiredSkills: Array.isArray(initialDraft.requiredSkills)
        ? initialDraft.requiredSkills
        : base.requiredSkills,
      accessibilityRequirements: Array.isArray(initialDraft.accessibilityRequirements)
        ? initialDraft.accessibilityRequirements
        : base.accessibilityRequirements,
      ...(initialDraft.examDetails || {}),
    };
  });
  const [stepError, setStepError] = useState('');
  const [submittedRequest, setSubmittedRequest] = useState(null);

  const isExam = form.category === 'Exam Writing Assistance';
  const presets = TASK_PRESETS_BY_CATEGORY[form.category] || [];

  const speechLang =
    settings.language === 'te'
      ? 'te-IN'
      : settings.language === 'hi'
      ? 'hi-IN'
      : 'en-IN';

  const { isSupported, isListening, error: speechError, startListening, stopListening } =
    useSpeechToText({
      lang: speechLang,
      onResult: (transcript) => {
        setForm((prev) => ({
          ...prev,
          description: prev.description ? `${prev.description} ${transcript}` : transcript,
        }));
        announce('Voice note added.');
      },
    });

  const updateField = useCallback((key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setStepError('');
  }, []);

  const selectCategory = useCallback((catId) => {
    const catPresets = TASK_PRESETS_BY_CATEGORY[catId] || [];
    const first = catPresets[0];
    setForm((prev) => ({
      ...prev,
      category: catId,
      presetId: first?.id || '',
      title: first?.title || catId,
      description: first?.description || `${catId} requested.`,
      requiredSkills: first?.skills || [catId],
    }));
    setStepError('');
  }, []);

  const selectPreset = useCallback((preset) => {
    setForm((prev) => ({
      ...prev,
      presetId: preset.id,
      title: preset.title,
      description: preset.description,
      requiredSkills: preset.skills,
    }));
    setStepError('');
  }, []);

  const toggleAccessibilityOption = (option) => {
    setForm((prev) => {
      const exists = prev.accessibilityRequirements.includes(option);
      return {
        ...prev,
        accessibilityRequirements: exists
          ? prev.accessibilityRequirements.filter((item) => item !== option)
          : [...prev.accessibilityRequirements, option],
      };
    });
  };

  const validateAndNext = useCallback(() => {
    if (step === 2) {
      if (!form.title.trim() || !form.date || !form.time || !form.location.trim()) {
        setStepError('Please choose your task, date, time, and location.');
        return;
      }
    }
    setStep((s) => Math.min(4, s + 1));
  }, [step, form.title, form.date, form.time, form.location]);

  const goBack = useCallback(() => {
    setStepError('');
    setStep((s) => Math.max(1, s - 1));
  }, []);

  const buildPayload = useCallback(
    (asDraft = false) => ({
      beneficiaryId: beneficiaryOverride?.id || user?.id || 'usr-ben-01',
      beneficiaryName: beneficiaryOverride?.name || user?.name || 'Ananya Rao',
      category: form.category,
      title: form.title.trim() || `${form.category} Booking`,
      description: form.description.trim() || `${form.category} requested.`,
      preferredLanguage: form.preferredLanguage,
      requiredSkills: form.requiredSkills,
      date: form.date,
      time: form.time,
      durationHours: Number(form.durationHours) || 2,
      location: form.location.trim() || VENUE_OPTIONS[0],
      accessibilityRequirements: form.accessibilityRequirements,
      isExamRequest: isExam,
      examDetails: isExam
        ? {
            authority: form.authority,
            examName: form.examName,
            subject: form.subject,
            requiredQualification: form.requiredQualification,
            scribeMode: form.scribeMode,
            institutionApprovalStatus: 'Pending',
            supportingInfo: form.supportingInfo,
          }
        : null,
      status: asDraft ? 'Draft' : 'Booking Submitted',
    }),
    [beneficiaryOverride, user, form, isExam]
  );

  const handleSaveDraft = () => {
    const payload = buildPayload(true);
    if (initialDraft?.id) {
      updateRequest(initialDraft.id, payload);
      setSubmittedRequest({ ...initialDraft, ...payload });
    } else {
      const created = createRequest(payload, user?.name);
      setSubmittedRequest(created);
    }
    setStep(4);
  };

  const handleSubmitFinal = useCallback(() => {
    if (!form.consentAccepted) {
      setStepError('Please check the consent box to confirm your booking.');
      return;
    }
    const payload = buildPayload(false);
    let result;
    if (initialDraft?.id) {
      updateRequest(initialDraft.id, {
        ...payload,
        status: 'Booking Submitted',
        history: [
          ...(initialDraft.history || []),
          {
            status: 'Booking Submitted',
            timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
            note: 'Draft finalized and submitted.',
          },
        ],
      });
      result = { ...initialDraft, ...payload, status: 'Booking Submitted' };
    } else {
      result = createRequest(payload, user?.name);
    }
    setSubmittedRequest(result);
    setStep(4);
    announce(`Booking ${result.id} submitted.`);
  }, [form.consentAccepted, buildPayload, initialDraft, updateRequest, createRequest, user, announce]);

  // Spoken summary for Voice Command users
  const getStepSpokenPrompt = useCallback(() => {
    if (step === 1) {
      return `Step 1: What help do you need? Option 1 Exam Writing Assistance, Option 2 Reading Assistance, Option 3 Form Filling Assistance, Option 4 Hospital Assistance. Currently selected: ${form.category}. Say Next to continue.`;
    }
    if (step === 2) {
      return `Step 2: When and where? Selected ${form.title}, on ${form.date} at ${form.time}, ${form.location}, in ${form.preferredLanguage}. Say Next to review.`;
    }
    if (step === 3) {
      return `Step 3: Review your booking. ${form.category}, ${form.title}, on ${form.date} at ${form.time}. Say Confirm Consent and then Submit.`;
    }
    return `Step 4: Booking ${submittedRequest?.id || ''} confirmed.`;
  }, [step, form, submittedRequest]);

  useEffect(() => {
    onStepPromptChange?.(getStepSpokenPrompt());
  }, [getStepSpokenPrompt, onStepPromptChange]);

  const lastSignalIdRef = useRef(null);
  useEffect(() => {
    if (!voiceCommandSignal?.phrase || voiceCommandSignal.id === lastSignalIdRef.current) return;
    lastSignalIdRef.current = voiceCommandSignal.id;
    const phrase = voiceCommandSignal.phrase.toLowerCase();

    if (phrase.includes('next') || phrase.includes('continue')) {
      validateAndNext();
      return;
    }
    if (phrase.includes('back') || phrase.includes('previous')) {
      goBack();
      return;
    }
    if (phrase.includes('telugu')) {
      updateField('preferredLanguage', 'Telugu');
      return;
    }
    if (phrase.includes('hindi')) {
      updateField('preferredLanguage', 'Hindi');
      return;
    }
    if (phrase.includes('english')) {
      updateField('preferredLanguage', 'English');
      return;
    }
    if (phrase.includes('consent') || phrase.includes('confirm')) {
      if (step === 3) updateField('consentAccepted', true);
      return;
    }
    if (phrase.includes('submit')) {
      if (step === 3) handleSubmitFinal();
      return;
    }

    const matchedCategory = ASSISTANCE_CATEGORIES.find(
      (c) =>
        phrase.includes(c.title.toLowerCase()) ||
        c.legacyAliases.some((a) => phrase.includes(a.toLowerCase()))
    );
    if (matchedCategory) {
      selectCategory(matchedCategory.id);
      return;
    }

    const optMatch = phrase.match(/option\s*([1-6])/);
    if (optMatch) {
      const idx = Number(optMatch[1]) - 1;
      if (step === 1 && ASSISTANCE_CATEGORIES[idx]) {
        selectCategory(ASSISTANCE_CATEGORIES[idx].id);
      } else if (step === 2 && presets[idx]) {
        selectPreset(presets[idx]);
      }
    }
  }, [
    voiceCommandSignal,
    step,
    presets,
    validateAndNext,
    goBack,
    updateField,
    selectCategory,
    selectPreset,
    handleSubmitFinal,
  ]);

  return (
    <div className="bg-white rounded-3xl border border-surface-border shadow-soft p-6 sm:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-surface-border">
        <div>
          <h2 className="text-2xl font-extrabold text-ink-main">
            {beneficiaryOverride
              ? `Book Assistance for ${beneficiaryOverride.name}`
              : 'Book Assistance'}
          </h2>
          <p className="text-sm text-ink-secondary mt-0.5">
            Step {step} of 4 — Simply choose your options (no typing needed)
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            icon={Volume2}
            onClick={() => speakText(getStepSpokenPrompt())}
          >
            Listen
          </Button>
          {step < 4 && (
            <Button size="sm" variant="outline" icon={Save} onClick={handleSaveDraft}>
              Save Draft
            </Button>
          )}
        </div>
      </div>

      {/* 4-Step Named Stepper */}
      <ol className="grid grid-cols-2 sm:grid-cols-4 gap-2.5" aria-label="Booking steps">
        {[
          { num: 1, label: '1. What help?' },
          { num: 2, label: '2. When & where?' },
          { num: 3, label: '3. Review' },
          { num: 4, label: '4. Confirmed' },
        ].map((item) => {
          const isCurrent = item.num === step;
          const isDone = item.num < step;
          return (
            <li
              key={item.num}
              className={`px-3.5 py-2.5 rounded-2xl border text-xs sm:text-sm font-bold flex items-center gap-2 transition ${
                isCurrent
                  ? 'bg-primary text-white border-primary shadow-xs'
                  : isDone
                  ? 'bg-emerald-50 text-semantic-success border-emerald-200'
                  : 'bg-surface-bg text-ink-muted border-surface-border'
              }`}
            >
              <span className="truncate">{item.label}</span>
            </li>
          );
        })}
      </ol>

      {stepError && (
        <div role="alert" className="p-4 rounded-2xl bg-red-50 border border-red-200 text-sm text-semantic-error font-semibold">
          {stepError}
        </div>
      )}

      {/* STEP 1: What help do you need? */}
      {step === 1 && (
        <div className="space-y-4">
          <h3 className="text-xl font-extrabold text-ink-main">Step 1: What help do you need?</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {ASSISTANCE_CATEGORIES.map((cat) => (
              <AssistanceCard
                key={cat.id}
                title={cat.title}
                description={cat.shortDesc}
                image={cat.image}
                imageAlt={cat.imageAlt}
                icon={cat.icon}
                selected={form.category === cat.id}
                actionLabel="Select This Help"
                onSelect={() => {
                  selectCategory(cat.id);
                  setStep(2);
                }}
              />
            ))}
          </div>
        </div>
      )}

      {/* STEP 2: When and where? */}
      {step === 2 && (
        <div className="space-y-6">
          <div>
            <h3 className="text-xl font-extrabold text-ink-main">Step 2: When and where?</h3>
            <p className="text-sm text-ink-secondary mt-0.5">
              Tap the options that fit your {form.category.toLowerCase()} booking.
            </p>
          </div>

          {/* Task Type Presets */}
          <div className="space-y-2.5">
            <span className="block text-sm font-bold text-ink-main">Which kind of task is this?</span>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {presets.map((preset) => {
                const selected = form.presetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => selectPreset(preset)}
                    aria-pressed={selected}
                    className={`min-h-[48px] p-4 rounded-2xl border text-left transition space-y-1 ${
                      selected
                        ? 'border-primary bg-primary-50 ring-2 ring-primary-light'
                        : 'border-surface-border bg-surface-bg hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-bold text-sm text-ink-main">{preset.title}</p>
                      {selected && <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />}
                    </div>
                    <p className="text-xs text-ink-secondary">{preset.description}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Preferred Language */}
          <div className="space-y-2">
            <span className="block text-sm font-bold text-ink-main">Preferred Language</span>
            <div className="grid grid-cols-3 gap-3" role="group" aria-label="Preferred Language">
              {['English', 'Telugu', 'Hindi'].map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => updateField('preferredLanguage', lang)}
                  aria-pressed={form.preferredLanguage === lang}
                  className={`min-h-[48px] px-4 py-3 rounded-2xl border text-sm font-bold transition ${
                    form.preferredLanguage === lang
                      ? 'bg-primary text-white border-primary'
                      : 'bg-white text-ink-main border-surface-border hover:bg-slate-50'
                  }`}
                >
                  {lang === 'Telugu' ? 'Telugu (తెలుగు)' : lang === 'Hindi' ? 'Hindi (हिन्दी)' : lang}
                </button>
              ))}
            </div>
          </div>

          {/* Date, Time & Duration */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="space-y-2">
              <span className="block text-sm font-bold text-ink-main">Choose Date</span>
              <div className="grid grid-cols-2 gap-2.5">
                {DATE_PRESETS.map((dp) => (
                  <button
                    key={dp.value}
                    type="button"
                    onClick={() => updateField('date', dp.value)}
                    aria-pressed={form.date === dp.value}
                    className={`min-h-[48px] p-3 rounded-2xl border text-left text-xs font-semibold transition ${
                      form.date === dp.value
                        ? 'bg-primary text-white border-primary'
                        : 'bg-surface-bg text-ink-main border-surface-border hover:bg-slate-100'
                    }`}
                  >
                    <span className="block font-bold text-sm">{dp.label}</span>
                    <span className="opacity-85">{dp.value}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <span className="block text-sm font-bold text-ink-main">Choose Start Time</span>
                <div className="grid grid-cols-2 gap-2">
                  {TIME_SLOT_OPTIONS.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => updateField('time', slot)}
                      aria-pressed={form.time === slot}
                      className={`min-h-[48px] px-3 py-2.5 rounded-2xl border text-xs font-bold transition ${
                        form.time === slot
                          ? 'bg-primary text-white border-primary'
                          : 'bg-surface-bg text-ink-main border-surface-border hover:bg-slate-100'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <span className="block text-sm font-bold text-ink-main">Duration</span>
                <div className="grid grid-cols-4 gap-2">
                  {DURATION_OPTIONS.map((hrs) => (
                    <button
                      key={hrs}
                      type="button"
                      onClick={() => updateField('durationHours', hrs)}
                      aria-pressed={form.durationHours === hrs}
                      className={`min-h-[48px] px-2 py-2.5 rounded-2xl border text-xs font-bold transition ${
                        form.durationHours === hrs
                          ? 'bg-primary text-white border-primary'
                          : 'bg-surface-bg text-ink-main border-surface-border hover:bg-slate-100'
                      }`}
                    >
                      {hrs} hr{hrs > 1 ? 's' : ''}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Venue */}
          <div className="space-y-2">
            <span className="block text-sm font-bold text-ink-main">Where will we meet?</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {VENUE_OPTIONS.map((venue) => (
                <button
                  key={venue}
                  type="button"
                  onClick={() => updateField('location', venue)}
                  aria-pressed={form.location === venue}
                  className={`min-h-[48px] px-4 py-3 rounded-2xl border text-left text-xs font-bold transition ${
                    form.location === venue
                      ? 'bg-primary text-white border-primary'
                      : 'bg-surface-bg text-ink-main border-surface-border hover:bg-slate-100'
                  }`}
                >
                  {venue}
                </button>
              ))}
            </div>
          </div>

          {/* Support / Accessibility Preferences */}
          <div className="space-y-2">
            <span className="block text-sm font-bold text-ink-main">
              Any special support needed? (Optional)
            </span>
            <div className="flex flex-wrap gap-2">
              {ACCESSIBILITY_OPTION_CHIPS.map((chip) => {
                const active = form.accessibilityRequirements.includes(chip);
                return (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => toggleAccessibilityOption(chip)}
                    aria-pressed={active}
                    className={`min-h-[48px] px-4 py-2 rounded-full border text-xs font-bold transition ${
                      active
                        ? 'bg-primary-50 text-primary border-primary'
                        : 'bg-white text-ink-secondary border-surface-border hover:bg-slate-50'
                    }`}
                  >
                    {active ? '✓ ' : ''}
                    {chip}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Examination Requirements (shown only for Exam Writing Assistance) */}
          {isExam && (
            <div className="p-5 rounded-3xl bg-primary-50/60 border border-teal-200 space-y-4">
              <div className="flex items-start gap-2.5 text-xs text-ink-main">
                <ShieldAlert className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-extrabold text-sm">Examination Information &amp; Institution Requirements</p>
                  <p className="mt-0.5 text-ink-secondary">
                    Examination assistance requires the applicable examination authority&apos;s approval.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <span className="block text-xs font-bold text-ink-main">Examination Authority</span>
                  {EXAM_AUTHORITY_OPTIONS.map((auth) => (
                    <button
                      key={auth}
                      type="button"
                      onClick={() => updateField('authority', auth)}
                      aria-pressed={form.authority === auth}
                      className={`w-full min-h-[48px] px-3 py-2 rounded-xl border text-left text-xs font-semibold ${
                        form.authority === auth
                          ? 'bg-primary text-white border-primary'
                          : 'bg-white text-ink-main border-surface-border'
                      }`}
                    >
                      {auth}
                    </button>
                  ))}
                </div>

                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <span className="block text-xs font-bold text-ink-main">Exam Mode</span>
                    <div className="grid grid-cols-2 gap-2">
                      {['Institution Panel Mode', 'Own-Scribe Mode'].map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => updateField('scribeMode', mode)}
                          aria-pressed={form.scribeMode === mode}
                          className={`min-h-[48px] px-3 py-2 rounded-xl border text-xs font-bold ${
                            form.scribeMode === mode
                              ? 'bg-primary text-white border-primary'
                              : 'bg-white text-ink-main border-surface-border'
                          }`}
                        >
                          {mode}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="block text-xs font-bold text-ink-main">Subject Stream</span>
                    {EXAM_SUBJECT_OPTIONS.map((sub) => (
                      <button
                        key={sub}
                        type="button"
                        onClick={() => updateField('subject', sub)}
                        aria-pressed={form.subject === sub}
                        className={`w-full min-h-[48px] px-3 py-2 rounded-xl border text-left text-xs font-semibold ${
                          form.subject === sub
                            ? 'bg-primary text-white border-primary'
                            : 'bg-white text-ink-main border-surface-border'
                        }`}
                      >
                        {sub}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <DisabilityCertificateUpload compact />
            </div>
          )}

          {/* Optional Voice / Custom Note */}
          <div className="pt-2 border-t border-surface-border">
            <button
              type="button"
              onClick={() => setShowCustomNote((v) => !v)}
              aria-expanded={showCustomNote}
              className="min-h-[48px] inline-flex items-center gap-2 text-xs font-bold text-primary hover:underline"
            >
              <ChevronDown className={`w-4 h-4 transition-transform ${showCustomNote ? 'rotate-180' : ''}`} />
              <span>Optional: Add extra voice or text note (not required)</span>
            </button>

            {showCustomNote && (
              <div className="mt-3 space-y-3 p-4 rounded-2xl bg-surface-bg border border-surface-border">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-ink-main">Extra Note (Optional)</span>
                  <button
                    type="button"
                    onClick={isListening ? stopListening : startListening}
                    className={`min-h-[48px] px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border ${
                      isListening
                        ? 'bg-semantic-error text-white border-semantic-error'
                        : 'bg-primary-50 text-primary border-teal-200'
                    }`}
                  >
                    {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                    <span>
                      {isListening
                        ? 'Stop Voice Input'
                        : isSupported
                        ? 'Speak Note (Voice)'
                        : 'Voice Input (Text Fallback)'}
                    </span>
                  </button>
                </div>
                {speechError && <p className="text-xs text-amber-800">{speechError}</p>}
                <Input
                  label="Custom Title (Optional)"
                  value={form.title}
                  onChange={(e) => updateField('title', e.target.value)}
                />
                <Textarea
                  label="Extra Details (Optional)"
                  rows={2}
                  value={form.description}
                  onChange={(e) => updateField('description', e.target.value)}
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* STEP 3: Review your booking */}
      {step === 3 && (
        <div className="space-y-5">
          <h3 className="text-xl font-extrabold text-ink-main">Step 3: Review your booking</h3>
          <div className="p-5 rounded-3xl bg-surface-bg border border-surface-border space-y-4 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-surface-border">
              <div>
                <p className="text-xs font-bold uppercase text-ink-muted">Help Selected</p>
                <p className="text-base font-extrabold text-ink-main">{form.category}</p>
              </div>
              <Button size="sm" variant="outline" icon={Edit3} onClick={() => setStep(1)}>
                Change Help
              </Button>
            </div>

            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="space-y-1.5">
                <p><strong>Task:</strong> {form.title}</p>
                <p><strong>When:</strong> {form.date} at {form.time} ({form.durationHours} hours)</p>
                <p><strong>Where:</strong> {form.location}</p>
                <p><strong>Language:</strong> {form.preferredLanguage}</p>
                {form.accessibilityRequirements.length > 0 && (
                  <p><strong>Support Needs:</strong> {form.accessibilityRequirements.join(', ')}</p>
                )}
                {isExam && (
                  <p className="text-primary font-semibold">
                    Exam Details: {form.subject} • {form.scribeMode} — {form.authority}
                  </p>
                )}
              </div>
              <Button size="sm" variant="outline" icon={Edit3} onClick={() => setStep(2)}>
                Edit Details
              </Button>
            </div>
          </div>

          <label className="flex items-start gap-3 p-4 rounded-2xl border border-surface-border cursor-pointer hover:bg-slate-50">
            <input
              type="checkbox"
              checked={form.consentAccepted}
              onChange={(e) => updateField('consentAccepted', e.target.checked)}
              className="mt-1 w-5 h-5 rounded border-slate-300 text-primary"
            />
            <span className="text-sm text-ink-main">
              I confirm that my booking details are correct and agree to share these task details with verified helpers{isExam ? ' and the examination authority for approval' : ''}.
            </span>
          </label>
        </div>
      )}

      {/* STEP 4: Confirm booking */}
      {step === 4 && submittedRequest && (
        <div role="status" className="py-6 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-emerald-50 text-semantic-success flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" aria-hidden="true" />
          </div>
          <BookingStatus status={submittedRequest.status} />
          <h3 className="text-2xl font-extrabold text-ink-main">
            {submittedRequest.status === 'Draft'
              ? 'Booking Saved as Draft'
              : 'Booking Confirmed & Submitted'}
          </h3>
          <p className="text-sm text-ink-secondary max-w-md mx-auto">
            Booking Reference: <strong>{submittedRequest.id}</strong>.{' '}
            {submittedRequest.isExamRequest
              ? 'Examination assistance requires the applicable examination authority’s approval.'
              : 'We are finding a verified helper for you. You can follow every step in My Bookings.'}
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Button
              onClick={() => {
                setForm(buildDefaultForm(user));
                setStep(1);
                setSubmittedRequest(null);
                onComplete?.(submittedRequest);
              }}
            >
              Go to My Bookings
            </Button>
          </div>
        </div>
      )}

      {/* Footer Navigation */}
      {step < 4 && (
        <div className="pt-4 border-t border-surface-border flex items-center justify-between gap-3">
          {step > 1 ? (
            <Button variant="outline" icon={ArrowLeft} onClick={goBack}>
              Back
            </Button>
          ) : (
            <div />
          )}
          {step < 3 ? (
            <Button icon={ArrowRight} onClick={validateAndNext}>
              Next
            </Button>
          ) : (
            <Button variant="primary" icon={CheckCircle2} onClick={handleSubmitFinal}>
              Confirm Booking
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import {
  PenTool,
  BookOpen,
  FileText,
  Hospital,
  HeartHandshake,
  CalendarClock,
  ShieldCheck,
  CheckCircle2,
  ChevronDown,
  ArrowRight,
  Mail,
  HelpCircle,
  UserCheck,
  Lock,
  Users,
  Mic,
  Accessibility,
} from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Button from '../components/ui/Button';
import { Input, Textarea } from '../components/ui/Input';
import heroCollaboration from '../assets/hero-collaboration.jpg';

const SERVICE_CARDS = [
  { key: 'examScribe', category: 'Examination Scribe', icon: PenTool, badge: 'Academic & Competitive', color: 'text-primary bg-primary-50 border-blue-200/70' },
  { key: 'docReading', category: 'Document Reading', icon: BookOpen, badge: 'Study & Official', color: 'text-secondary bg-secondary-50 border-teal-200/70' },
  { key: 'formFilling', category: 'Form Filling', icon: FileText, badge: 'Applications & KYC', color: 'text-primary bg-primary-50 border-blue-200/70' },
  { key: 'hospital', category: 'Hospital Accompaniment', icon: Hospital, badge: 'OPD & Checkups', color: 'text-secondary bg-secondary-50 border-teal-200/70' },
  { key: 'everyday', category: 'Everyday Assistance', icon: HeartHandshake, badge: 'Elderly & Mobility', color: 'text-primary bg-primary-50 border-blue-200/70' },
  { key: 'recurring', category: 'Recurring Assistance', icon: CalendarClock, badge: 'Weekly Schedule', color: 'text-secondary bg-secondary-50 border-teal-200/70' },
];

const USER_PATHWAYS = [
  {
    title: 'Need Help (Students, Elderly & Persons with Disabilities)',
    desc: 'Book exam writing, reading, or hospital support using zero-typing option cards, voice commands, and certificate verification.',
    cta: 'Need Help — Get Started',
    to: '/register?role=beneficiary',
    icon: Accessibility,
    accent: 'border-teal-200 bg-primary-50/40',
  },
  {
    title: 'Become a Helper (Verified Volunteers)',
    desc: 'Complete identity & credential verification, manage your weekly availability calendar, and accept meaningful local bookings.',
    cta: 'Become a Helper',
    to: '/register?role=volunteer',
    icon: HeartHandshake,
    accent: 'border-blue-200 bg-secondary-50/40',
  },
  {
    title: 'Family & Caregiver',
    desc: 'Coordinate bookings on behalf of loved ones within transparent, time-bound consent permissions.',
    cta: 'Family & Caregiver Sign Up',
    to: '/register?role=caregiver',
    icon: Users,
    accent: 'border-slate-200 bg-white',
  },
];

const FAQS = [
  {
    q: 'Who makes the final decision on an examination scribe?',
    a: 'Final examination scribe approval belongs to the examination authority. ScribeMate supports Own-Scribe Mode and Institution Panel Mode, checks advisory qualification criteria, and routes requests cleanly.',
  },
  {
    q: 'How are helper contact details protected?',
    a: 'Personal phone numbers and email addresses remain hidden on both sides until the booking reaches an authorized confirmation state.',
  },
  {
    q: 'Can a family member or caregiver book assistance on behalf of someone?',
    a: 'Yes. Family & Caregiver accounts can connect through an explicit consent workflow. Permissions (granted, pending, expired, or revoked) can be managed anytime.',
  },
  {
    q: 'Is ScribeMate an emergency medical or rescue service?',
    a: 'No. ScribeMate coordinates planned, scheduled assistance such as hospital accompaniment, reading, and exam scribing. Emergency contact notifications are only for planned visit updates.',
  },
];

export default function LandingPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [openFaq, setOpenFaq] = useState(0);
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });

  const steps = t('howItWorks.steps', { returnObjects: true }) || [];

  const handleBookCategory = (category) => {
    navigate(`/register?role=beneficiary&category=${encodeURIComponent(category)}`);
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (!contactForm.name.trim() || !contactForm.email.trim() || !contactForm.message.trim()) return;
    setContactSubmitted(true);
    setContactForm({ name: '', email: '', message: '' });
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-surface-bg">
      <Navbar />

      <main id="main-content" className="flex-1">
        {/* Hero Section */}
        <section className="relative bg-gradient-to-b from-blue-50/70 via-white to-surface-bg border-b border-slate-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="lg:col-span-6 space-y-6"
              >
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-white text-primary border border-blue-200 shadow-xs">
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  <span>{t('hero.badge')}</span>
                </span>

                <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-ink-main leading-[1.12]">
                  {t('hero.headline')}
                </h1>

                <p className="text-lg sm:text-xl text-ink-secondary leading-relaxed max-w-xl">
                  {t('hero.subheadline')}
                </p>

                <div className="flex flex-wrap items-center gap-3.5 pt-1">
                  <Button
                    size="lg"
                    icon={ArrowRight}
                    onClick={() => navigate('/register?role=beneficiary')}
                  >
                    {t('hero.primaryCta')}
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    onClick={() => navigate('/register?role=volunteer')}
                  >
                    {t('hero.secondaryCta')}
                  </Button>
                </div>

                {/* Clear Feature Trust Strip */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-slate-200/80">
                  <div className="flex items-center gap-2 text-xs font-semibold text-ink-main">
                    <UserCheck className="w-4 h-4 text-secondary shrink-0" aria-hidden="true" />
                    <span>Verified Volunteers</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-ink-main">
                    <Mic className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                    <span>Voice & Option Booking</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-ink-main">
                    <Lock className="w-4 h-4 text-secondary shrink-0" aria-hidden="true" />
                    <span>Consent & Privacy First</span>
                  </div>
                </div>

                <div className="pt-1">
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-50 border border-blue-200 text-sm font-bold text-primary hover:bg-blue-100 transition"
                  >
                    Explore all 4 role dashboards in interactive Demo Mode →
                  </Link>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.45 }}
                className="lg:col-span-6 relative"
              >
                <div className="rounded-3xl overflow-hidden border-4 border-white shadow-card bg-slate-100">
                  <img
                    src={heroCollaboration}
                    alt="A student with a visual impairment calmly dictating at a sunlit library desk while an attentive verified volunteer scribe takes notes respectfully"
                    className="w-full h-auto object-cover aspect-[16/10]"
                  />
                </div>
                <div className="mt-4 sm:mt-0 sm:absolute sm:-bottom-4 sm:left-6 sm:right-6 bg-white/95 backdrop-blur rounded-2xl border border-slate-200 p-4 shadow-soft flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-ink-main">
                    <CheckCircle2 className="w-4 h-4 text-semantic-success shrink-0" aria-hidden="true" />
                    <span>{t('hero.trustNote')}</span>
                  </div>
                  <span className="text-[11px] font-bold text-primary bg-primary-50 px-2.5 py-1 rounded-full">
                    WCAG 2.2 AA • EN / తె / हि
                  </span>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Clear Role Identification Strip */}
        <section className="py-12 lg:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <p className="text-xs font-extrabold uppercase tracking-widest text-primary">
                Who ScribeMate Serves
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-ink-main mt-1.5">
                Choose Your Role to Get Started
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {USER_PATHWAYS.map((path) => {
                const Icon = path.icon;
                return (
                  <div
                    key={path.title}
                    className={`rounded-2xl border p-6 shadow-soft flex flex-col justify-between gap-5 ${path.accent}`}
                  >
                    <div className="space-y-3">
                      <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 text-primary flex items-center justify-center shadow-xs">
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <h3 className="text-lg font-extrabold text-ink-main">{path.title}</h3>
                      <p className="text-sm text-ink-secondary leading-relaxed">{path.desc}</p>
                    </div>
                    <Button variant="outline" className="bg-white w-full justify-between" icon={ArrowRight} onClick={() => navigate(path.to)}>
                      {path.cta}
                    </Button>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Assistance Services */}
        <section id="services" className="py-14 lg:py-20 bg-white border-y border-slate-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div className="max-w-2xl">
                <p className="text-xs font-extrabold uppercase tracking-widest text-secondary">
                  Support Categories
                </p>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-ink-main mt-1.5">
                  {t('services.heading')}
                </h2>
                <p className="text-base text-ink-secondary mt-2">{t('services.subheading')}</p>
              </div>
              <Button variant="outline" onClick={() => navigate('/register?role=beneficiary')}>
                Open Option-Based Booking
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {SERVICE_CARDS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.key}
                    className="bg-surface-bg/70 hover:bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs hover:shadow-card transition flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3 mb-4">
                        <div className={`w-12 h-12 rounded-xl border ${item.color} flex items-center justify-center`}>
                          <Icon className="w-6 h-6" aria-hidden="true" />
                        </div>
                        <span className="text-[11px] font-bold text-ink-secondary bg-white border border-slate-200 px-2.5 py-1 rounded-full">
                          {item.badge}
                        </span>
                      </div>
                      <h3 className="text-lg font-extrabold text-ink-main">
                        {t(`services.items.${item.key}.title`)}
                      </h3>
                      <p className="text-sm text-ink-secondary mt-2 leading-relaxed">
                        {t(`services.items.${item.key}.description`)}
                      </p>
                    </div>
                    <div className="mt-6 pt-4 border-t border-slate-200/80">
                      <button
                        type="button"
                        onClick={() => handleBookCategory(item.category)}
                        className="touch-target w-full inline-flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-bold text-primary bg-white border border-blue-200/80 hover:bg-primary hover:text-white hover:border-primary transition"
                      >
                        <span>{t('services.bookAction')}</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="py-16 lg:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-12">
              <p className="text-xs font-extrabold uppercase tracking-widest text-primary">
                4-Step Workflow
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-ink-main mt-1.5">
                {t('howItWorks.heading')}
              </h2>
              <p className="text-base text-ink-secondary mt-2">{t('howItWorks.subheading')}</p>
            </div>

            <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {Array.isArray(steps) &&
                steps.map((step, idx) => (
                  <li
                    key={idx}
                    className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-soft flex flex-col gap-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="w-10 h-10 rounded-xl bg-primary text-white font-extrabold text-sm flex items-center justify-center">
                        0{idx + 1}
                      </span>
                      <span className="text-xs font-bold text-ink-muted">Step {idx + 1}</span>
                    </div>
                    <h3 className="text-lg font-extrabold text-ink-main pt-1">{step.title}</h3>
                    <p className="text-sm text-ink-secondary leading-relaxed">{step.description}</p>
                  </li>
                ))}
            </ol>
          </div>
        </section>

        {/* Why Choose ScribeMate & Verification */}
        <section id="about" className="py-16 lg:py-20 bg-white border-y border-slate-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            <div className="bg-surface-bg/70 rounded-2xl border border-slate-200/90 p-8 space-y-5">
              <span className="inline-block text-xs font-extrabold uppercase tracking-widest text-primary">
                Built for Trust & Dignity
              </span>
              <h2 className="text-2xl font-extrabold text-ink-main">Why Choose ScribeMate?</h2>
              <p className="text-sm text-ink-secondary leading-relaxed">
                Assistance for examinations, medical visits, and daily living requires structured matching, accessibility-first interfaces, and clear accountability.
              </p>
              <ul className="space-y-3.5 text-sm text-ink-main">
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-secondary shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Option-only zero-typing booking, Voice Command Mode for blind users, high contrast, adjustable text size, and English / తెలుగు / हिन्दी support.</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-secondary shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Consent-driven caregiver delegation so trusted family members can coordinate without overstepping permissions.</span>
                </li>
                <li className="flex items-start gap-3">
                  <Lock className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Privacy-by-design: contact information stays protected until authorized confirmation.</span>
                </li>
              </ul>
            </div>

            <div id="verification" className="bg-surface-bg/70 rounded-2xl border border-slate-200/90 p-8 space-y-5">
              <div className="inline-flex items-center gap-2 text-secondary font-extrabold text-xs uppercase tracking-widest">
                <UserCheck className="w-4 h-4" aria-hidden="true" />
                <span>Volunteer Verification Process</span>
              </div>
              <h2 className="text-2xl font-extrabold text-ink-main">Verified Before Assignment</h2>
              <p className="text-sm text-ink-secondary leading-relaxed">
                Unverified volunteers cannot accept assignments requiring verification. Every volunteer completes a structured review workflow:
              </p>
              <ol className="space-y-3 text-sm text-ink-main">
                <li className="p-3.5 rounded-xl bg-white border border-slate-200">
                  <strong>1. Identity & Academic Credentials:</strong> Secure upload of photo ID and qualification records for authorized review.
                </li>
                <li className="p-3.5 rounded-xl bg-white border border-slate-200">
                  <strong>2. Scribe Ethics & Accessibility Orientation:</strong> Mandatory completion of neutrality and assistive etiquette training modules.
                </li>
                <li className="p-3.5 rounded-xl bg-white border border-slate-200">
                  <strong>3. Authority & Admin Review:</strong> Qualification limits for examination scribes and disability certificates are verified before approval.
                </li>
              </ol>
            </div>
          </div>
        </section>

        {/* FAQ & Contact */}
        <section id="faq" className="py-16 lg:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-7 space-y-6">
              <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-widest">
                <HelpCircle className="w-4 h-4" aria-hidden="true" />
                <span>Frequently Asked Questions</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-ink-main">
                Clear Answers on Eligibility, Privacy & Support
              </h2>

              <div className="space-y-3">
                {FAQS.map((item, index) => {
                  const isOpen = openFaq === index;
                  return (
                    <div
                      key={index}
                      className="rounded-2xl border border-slate-200/90 bg-white shadow-xs overflow-hidden"
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaq(isOpen ? -1 : index)}
                        className="w-full touch-target px-5 py-4 text-left flex items-center justify-between gap-4 font-bold text-ink-main hover:bg-slate-50 transition"
                      >
                        <span>{item.q}</span>
                        <ChevronDown
                          className={`w-5 h-5 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                          aria-hidden="true"
                        />
                      </button>
                      {isOpen && (
                        <div className="px-5 pb-4 text-sm text-ink-secondary leading-relaxed">
                          {item.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-200/90 bg-white shadow-soft p-6 sm:p-8">
                <div className="flex items-center gap-2 text-secondary font-bold text-xs uppercase tracking-widest mb-2">
                  <Mail className="w-4 h-4" aria-hidden="true" />
                  <span>Contact & Support</span>
                </div>
                <h3 className="text-xl font-extrabold text-ink-main">Need Help Getting Started?</h3>
                <p className="text-sm text-ink-secondary mt-1 mb-6">
                  Reach out for accessibility support or assistance guidance.
                </p>

                {contactSubmitted ? (
                  <div
                    role="status"
                    className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-semantic-success text-sm font-medium space-y-2"
                  >
                    <p className="font-bold">Support inquiry recorded (Demo Mode)</p>
                    <p>Thank you for contacting ScribeMate support. In production, this submits to the support desk queue.</p>
                    <Button size="sm" variant="outline" onClick={() => setContactSubmitted(false)}>
                      Send another message
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} className="space-y-4">
                    <Input
                      label="Your Name"
                      required
                      value={contactForm.name}
                      onChange={(e) => setContactForm((p) => ({ ...p, name: e.target.value }))}
                      placeholder="Enter your full name"
                    />
                    <Input
                      label="Email Address"
                      type="email"
                      required
                      value={contactForm.email}
                      onChange={(e) => setContactForm((p) => ({ ...p, email: e.target.value }))}
                      placeholder="you@example.com"
                    />
                    <Textarea
                      label="How can we help?"
                      required
                      value={contactForm.message}
                      onChange={(e) => setContactForm((p) => ({ ...p, message: e.target.value }))}
                      placeholder="Describe your question or accessibility request..."
                    />
                    <Button type="submit" className="w-full">
                      Send Message
                    </Button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

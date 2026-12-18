import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';

const PAGES = {
  accessibility: {
    title: 'Accessibility Commitment (WCAG 2.2 Level AA)',
    sections: [
      {
        heading: 'Built for Screen Readers, Keyboard Users & Low-Vision Access',
        body: 'ScribeMate targets WCAG 2.2 Level AA across public and authenticated pages. Every interactive control maintains visible keyboard focus, semantic landmarks, descriptive labels, and minimum 44x44px touch targets.',
      },
      {
        heading: 'Adaptive Controls Available on Every Page',
        body: 'Open the Accessibility panel from the top bar or floating button to switch to High Contrast mode, scale text up to 125% without horizontal scrolling, enable Reduced Motion, listen to page summaries via Text-to-Speech, or switch between English and Telugu.',
      },
    ],
  },
  privacy: {
    title: 'Privacy & Data Protection',
    sections: [
      {
        heading: 'Protected Contact Information',
        body: 'Need Help and Helper contact details (phone numbers, email addresses, and sensitive identity documents) are never exposed to unauthorized users. Contact sharing is gated behind backend authorization rules.',
      },
      {
        heading: 'Family & Caregiver Consent Boundaries',
        body: 'Family & Caregiver accounts only act on behalf of people who have granted explicit, time-bound consent. Access may be revoked at any time.',
      },
    ],
  },
  terms: {
    title: 'Terms & Examination Scribe Policy',
    sections: [
      {
        heading: 'Examination Authority Governance',
        body: 'Final examination scribe approval belongs to the examination authority. ScribeMate assists with structured qualification tracking, Own-Scribe declarations, and Institution Panel workflows, without overriding official exam board rules.',
      },
      {
        heading: 'Planned Assistance Scope',
        body: 'ScribeMate coordinates scheduled support such as exam scribing, reading, form filling, and hospital accompaniment. It is not an emergency-response or ambulance dispatch service.',
      },
    ],
  },
};

export default function InfoPage({ pageKey }) {
  const info = PAGES[pageKey] || PAGES.accessibility;

  return (
    <div className="min-h-screen flex flex-col bg-surface-bg">
      <Navbar />
      <main id="main-content" className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 py-12">
        <div className="bg-white rounded-2xl border border-surface-border p-8 shadow-soft space-y-6">
          <Link to="/" className="text-sm font-semibold text-primary hover:underline">
            ← Back to ScribeMate Home
          </Link>
          <h1 className="text-3xl font-extrabold text-ink-main">{info.title}</h1>
          <div className="space-y-6">
            {info.sections.map((sec, idx) => (
              <section key={idx} className="space-y-2">
                <h2 className="text-lg font-bold text-ink-main">{sec.heading}</h2>
                <p className="text-sm text-ink-secondary leading-relaxed">{sec.body}</p>
              </section>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

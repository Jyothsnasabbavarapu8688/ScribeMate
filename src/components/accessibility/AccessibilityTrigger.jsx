import React from 'react';
import { Accessibility } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAccessibility } from '../../context/AccessibilityContext';

export default function AccessibilityTrigger({ variant = 'floating' }) {
  const { t } = useTranslation();
  const { setPanelOpen } = useAccessibility();

  if (variant === 'navbar') {
    return (
      <button
        type="button"
        onClick={() => setPanelOpen(true)}
        aria-label={t('accessibility.panelOpen')}
        className="touch-target inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-ink-main border border-surface-border bg-white hover:bg-slate-50 transition"
      >
        <Accessibility className="w-4 h-4 text-primary" aria-hidden="true" />
        <span className="hidden xl:inline">{t('nav.accessibility')}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setPanelOpen(true)}
      aria-label={t('accessibility.panelOpen')}
      className="fixed bottom-5 right-5 z-40 touch-target inline-flex items-center gap-2 px-4 py-3 rounded-full bg-primary text-white shadow-lg hover:bg-primary-hover transition font-semibold text-sm"
    >
      <Accessibility className="w-5 h-5" aria-hidden="true" />
      <span className="hidden sm:inline">{t('nav.accessibility')}</span>
    </button>
  );
}

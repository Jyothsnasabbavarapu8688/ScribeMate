import React, { useEffect, useRef } from 'react';
import { X, Volume2, VolumeX, RotateCcw, Eye, Type, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAccessibility } from '../../context/AccessibilityContext';
import LanguageSwitcher from './LanguageSwitcher';

const FONT_OPTIONS = [
  { label: 'Default (100%)', value: 1 },
  { label: 'Large (112%)', value: 1.125 },
  { label: 'Extra Large (125%)', value: 1.25 },
];

export default function AccessibilityPanel() {
  const { t } = useTranslation();
  const {
    settings,
    updateSetting,
    resetSettings,
    panelOpen,
    setPanelOpen,
    announce,
    speakText,
    stopSpeaking,
    isSpeaking,
  } = useAccessibility();

  const closeBtnRef = useRef(null);

  useEffect(() => {
    if (panelOpen) {
      closeBtnRef.current?.focus();
    }
  }, [panelOpen]);

  useEffect(() => {
    if (!panelOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setPanelOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [panelOpen, setPanelOpen]);

  const handleReadPage = () => {
    if (isSpeaking) {
      stopSpeaking();
      return;
    }
    const mainEl = document.getElementById('main-content');
    const text = mainEl
      ? mainEl.innerText.replace(/\s+/g, ' ').slice(0, 1400)
      : 'Welcome to ScribeMate, an inclusive assistance and volunteer matching platform.';
    speakText(text);
  };

  if (!panelOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="a11y-panel-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) setPanelOpen(false);
      }}
    >
      <div className="w-full max-w-md bg-white h-full overflow-y-auto shadow-2xl border-l border-surface-border p-6 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-surface-border">
            <div>
              <h2 id="a11y-panel-title" className="text-xl font-bold text-ink-main">
                {t('accessibility.title')}
              </h2>
              <p className="text-sm text-ink-secondary mt-1">{t('accessibility.subtitle')}</p>
            </div>
            <button
              ref={closeBtnRef}
              type="button"
              onClick={() => setPanelOpen(false)}
              aria-label={t('common.close')}
              className="touch-target inline-flex items-center justify-center rounded-lg border border-surface-border text-ink-secondary hover:bg-slate-100 hover:text-ink-main"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-6 space-y-6">
            {/* Language Switch */}
            <LanguageSwitcher />

            {/* Font Size */}
            <div className="p-4 rounded-xl border border-surface-border bg-surface-bg">
              <div className="flex items-center gap-2 font-semibold text-ink-main mb-3">
                <Type className="w-5 h-5 text-primary" aria-hidden="true" />
                <span>{t('accessibility.fontSize')}</span>
              </div>
              <div className="grid grid-cols-1 gap-2" role="group" aria-label={t('accessibility.fontSize')}>
                {FONT_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      updateSetting('fontScale', opt.value);
                      announce(`Text size set to ${opt.label}`);
                    }}
                    aria-pressed={settings.fontScale === opt.value}
                    className={`touch-target px-4 py-2 rounded-lg text-left text-sm font-medium border flex items-center justify-between transition ${
                      settings.fontScale === opt.value
                        ? 'bg-primary text-white border-primary'
                        : 'bg-white text-ink-main border-surface-border hover:bg-slate-50'
                    }`}
                  >
                    <span>{opt.label}</span>
                    {settings.fontScale === opt.value && <span aria-hidden="true">Selected</span>}
                  </button>
                ))}
              </div>
            </div>

            {/* High Contrast Toggle */}
            <div className="p-4 rounded-xl border border-surface-border bg-surface-bg flex items-start justify-between gap-4">
              <div>
                <label htmlFor="toggle-hc" className="flex items-center gap-2 font-semibold text-ink-main cursor-pointer">
                  <Eye className="w-5 h-5 text-primary" aria-hidden="true" />
                  <span>{t('accessibility.highContrast')}</span>
                </label>
                <p className="text-xs text-ink-secondary mt-1">{t('accessibility.highContrastDesc')}</p>
              </div>
              <button
                id="toggle-hc"
                type="button"
                role="switch"
                aria-checked={settings.highContrast}
                onClick={() => {
                  const next = !settings.highContrast;
                  updateSetting('highContrast', next);
                  announce(next ? 'High contrast mode enabled' : 'High contrast mode disabled');
                }}
                className={`touch-target relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border-2 transition ${
                  settings.highContrast ? 'bg-primary border-primary' : 'bg-slate-300 border-slate-300'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                    settings.highContrast ? 'translate-x-5' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>

            {/* Reduced Motion Toggle */}
            <div className="p-4 rounded-xl border border-surface-border bg-surface-bg flex items-start justify-between gap-4">
              <div>
                <label htmlFor="toggle-rm" className="flex items-center gap-2 font-semibold text-ink-main cursor-pointer">
                  <Sparkles className="w-5 h-5 text-primary" aria-hidden="true" />
                  <span>{t('accessibility.reducedMotion')}</span>
                </label>
                <p className="text-xs text-ink-secondary mt-1">{t('accessibility.reducedMotionDesc')}</p>
              </div>
              <button
                id="toggle-rm"
                type="button"
                role="switch"
                aria-checked={settings.reducedMotion}
                onClick={() => {
                  const next = !settings.reducedMotion;
                  updateSetting('reducedMotion', next);
                  announce(next ? 'Reduced motion enabled' : 'Reduced motion disabled');
                }}
                className={`touch-target relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border-2 transition ${
                  settings.reducedMotion ? 'bg-primary border-primary' : 'bg-slate-300 border-slate-300'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                    settings.reducedMotion ? 'translate-x-5' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>

            {/* Text to Speech */}
            <div className="p-4 rounded-xl border border-surface-border bg-surface-bg">
              <div className="flex items-center gap-2 font-semibold text-ink-main mb-2">
                <Volume2 className="w-5 h-5 text-secondary" aria-hidden="true" />
                <span>{t('accessibility.tts')}</span>
              </div>
              <button
                type="button"
                onClick={handleReadPage}
                className={`touch-target w-full px-4 py-2.5 rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-2 transition ${
                  isSpeaking
                    ? 'bg-semantic-error text-white'
                    : 'bg-secondary text-white hover:bg-secondary-hover'
                }`}
              >
                {isSpeaking ? (
                  <>
                    <VolumeX className="w-4 h-4" aria-hidden="true" />
                    <span>{t('accessibility.ttsStop')}</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4" aria-hidden="true" />
                    <span>{t('accessibility.ttsPlay')}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        <div className="pt-6 mt-6 border-t border-surface-border">
          <button
            type="button"
            onClick={resetSettings}
            className="touch-target w-full px-4 py-2.5 rounded-lg border border-surface-border text-sm font-semibold text-ink-main hover:bg-slate-100 inline-flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>{t('accessibility.reset')}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

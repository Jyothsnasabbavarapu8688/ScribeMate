import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';

const AccessibilityContext = createContext(null);

const DEFAULT_SETTINGS = {
  highContrast: false,
  fontScale: 1, // 0.95, 1, 1.125, 1.25
  reducedMotion: false,
  language: 'en',
  screenReaderHints: true,
};

export function AccessibilityProvider({ children }) {
  const { i18n } = useTranslation();
  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem('scribemate_a11y');
      if (saved) return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
    } catch {
      // ignore storage errors
    }
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    return { ...DEFAULT_SETTINGS, reducedMotion: Boolean(prefersReduced) };
  });

  const [panelOpen, setPanelOpen] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--sm-font-scale', String(settings.fontScale));
    root.classList.toggle('high-contrast', settings.highContrast);
    root.classList.toggle('reduced-motion', settings.reducedMotion);
    root.lang = settings.language;

    if (i18n.language !== settings.language) {
      i18n.changeLanguage(settings.language);
    }

    try {
      localStorage.setItem('scribemate_a11y', JSON.stringify(settings));
      localStorage.setItem('scribemate_lang', settings.language);
    } catch {
      // ignore
    }
  }, [settings, i18n]);

  const announce = useCallback((message) => {
    setAnnouncement('');
    setTimeout(() => setAnnouncement(message), 40);
  }, []);

  const updateSetting = useCallback((key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  }, []);

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    announce('Accessibility settings reset to defaults.');
  }, [announce]);

  const stopSpeaking = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  const speakText = useCallback(
    (text) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        announce('Text-to-speech is not supported in this browser.');
        return;
      }
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang =
        settings.language === 'te'
          ? 'te-IN'
          : settings.language === 'hi'
          ? 'hi-IN'
          : 'en-IN';
      utterance.rate = 0.96;
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      setIsSpeaking(true);
      window.speechSynthesis.speak(utterance);
    },
    [settings.language, announce]
  );

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  return (
    <AccessibilityContext.Provider
      value={{
        settings,
        updateSetting,
        resetSettings,
        panelOpen,
        setPanelOpen,
        announce,
        speakText,
        stopSpeaking,
        isSpeaking,
      }}
    >
      {children}
      {/* Live region for polite screen-reader announcements */}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      >
        {announcement}
      </div>
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility() {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) throw new Error('useAccessibility must be used inside AccessibilityProvider');
  return ctx;
}

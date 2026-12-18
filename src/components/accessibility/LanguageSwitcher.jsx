import React from 'react';
import { Languages } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAccessibility } from '../../context/AccessibilityContext';

export default function LanguageSwitcher({ showHeading = true }) {
  const { t } = useTranslation();
  const { settings, updateSetting, announce } = useAccessibility();

  const options = [
    { code: 'en', label: 'English', announcement: 'Language changed to English' },
    { code: 'te', label: 'తెలుగు (Telugu)', announcement: 'భాష తెలుగులోకి మార్చబడింది' },
    { code: 'hi', label: 'हिन्दी (Hindi)', announcement: 'भाषा हिन्दी में बदल दी गई है' },
  ];

  return (
    <div className="p-4 rounded-xl border border-surface-border bg-surface-bg">
      {showHeading && (
        <div className="flex items-center gap-2 font-semibold text-ink-main mb-3">
          <Languages className="w-5 h-5 text-primary" aria-hidden="true" />
          <span>{t('accessibility.language')}</span>
        </div>
      )}
      <div className="grid grid-cols-3 gap-2" role="group" aria-label={t('accessibility.language')}>
        {options.map((opt) => (
          <button
            key={opt.code}
            type="button"
            onClick={() => {
              updateSetting('language', opt.code);
              announce(opt.announcement);
            }}
            aria-pressed={settings.language === opt.code}
            className={`touch-target px-2.5 py-2 rounded-lg text-xs sm:text-sm font-semibold border transition ${
              settings.language === opt.code
                ? 'bg-primary text-white border-primary'
                : 'bg-white text-ink-main border-surface-border hover:bg-slate-50'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}

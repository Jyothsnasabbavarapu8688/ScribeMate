import React, { useState } from 'react';
import { Mic, MicOff, Volume2, VolumeX, Sparkles } from 'lucide-react';
import { useSpeechToText } from '../../hooks/useSpeech';
import { useAccessibility } from '../../context/AccessibilityContext';
import Button from '../../components/ui/Button';

export default function VoiceCommandBar({
  enabled,
  onToggle,
  onCommand,
  currentPromptText,
}) {
  const { settings, speakText, stopSpeaking, isSpeaking, announce } = useAccessibility();
  const [lastTranscript, setLastTranscript] = useState('');
  const [commandStatus, setCommandStatus] = useState('');

  const handleVoicePhrase = (phrase) => {
    const clean = phrase.trim();
    setLastTranscript(clean);
    const resultMsg = onCommand?.(clean.toLowerCase());
    const feedback = resultMsg || `Heard "${clean}".`;
    setCommandStatus(feedback);
    announce(feedback);
    if (enabled) {
      speakText(feedback);
    }
  };

  const speechLang =
    settings.language === 'te'
      ? 'te-IN'
      : settings.language === 'hi'
      ? 'hi-IN'
      : 'en-IN';

  const { isSupported, isListening, error, startListening, stopListening } = useSpeechToText({
    lang: speechLang,
    onResult: handleVoicePhrase,
  });

  if (!enabled) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-sm">
          <span className="w-9 h-9 rounded-xl bg-primary-50 text-primary flex items-center justify-center shrink-0">
            <Mic className="w-4 h-4" aria-hidden="true" />
          </span>
          <span className="text-ink-main">
            <strong>Voice Command Mode</strong> — Hands-free audio guidance and voice navigation for blind or low-vision users.
          </span>
        </div>
        <Button size="sm" variant="outline" onClick={() => onToggle(true)}>
          Enable Voice Command Control
        </Button>
      </div>
    );
  }

  return (
    <section
      aria-label="Voice Command Control Panel"
      className="bg-gradient-to-r from-blue-50 via-white to-teal-50/70 rounded-2xl p-5 shadow-soft space-y-4 border-2 border-primary/80"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-primary">
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>Blind / Hands-Free Voice Command Mode Active</span>
          </div>
          <p className="text-sm text-ink-secondary">
            Say commands like <strong>"New Request"</strong>, <strong>"Examination Scribe"</strong>, <strong>"Option 1"</strong>, <strong>"Next"</strong>, <strong>"Back"</strong>, or <strong>"Submit"</strong>.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onToggle(false)}
          className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-white hover:bg-slate-100 border border-slate-300 text-ink-main transition"
        >
          Turn Off Voice Mode
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={isListening ? stopListening : startListening}
          className={`touch-target px-5 py-3 rounded-xl font-bold text-sm inline-flex items-center gap-2 shadow-sm transition ${
            isListening
              ? 'bg-semantic-error hover:bg-red-800 text-white'
              : 'bg-primary hover:bg-primary-hover text-white'
          }`}
        >
          {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          <span>{isListening ? 'Stop Listening' : 'Speak Voice Command'}</span>
        </button>

        <button
          type="button"
          onClick={() =>
            isSpeaking
              ? stopSpeaking()
              : speakText(
                  currentPromptText ||
                    'You are in ScribeMate Beneficiary Dashboard. Say New Request to book assistance, or My Requests to check status.'
                )
          }
          className="touch-target px-4 py-3 rounded-xl font-semibold text-sm bg-secondary hover:bg-secondary-hover text-white shadow-sm inline-flex items-center gap-2 transition"
        >
          {isSpeaking ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          <span>{isSpeaking ? 'Stop Audio' : 'Read Current Options Aloud'}</span>
        </button>
      </div>

      {/* Quick Accessible Voice Command Triggers */}
      <div className="pt-3 border-t border-slate-200/80">
        <p className="text-xs font-semibold text-ink-secondary mb-2">
          {isSupported
            ? 'Or tap a quick voice command preset:'
            : 'Microphone speech recognition unavailable in this browser — tap any voice command preset below:'}
        </p>
        <div className="flex flex-wrap gap-2">
          {[
            'New Request',
            'Option 1',
            'Option 2',
            'Next',
            'Back',
            'My Requests',
            'Confirm Consent',
            'Submit',
          ].map((cmd) => (
            <button
              key={cmd}
              type="button"
              onClick={() => handleVoicePhrase(cmd)}
              className="px-3 py-1.5 rounded-xl bg-white hover:bg-primary-50 hover:border-primary border border-slate-300 text-xs font-bold text-ink-main transition"
            >
              “{cmd}”
            </button>
          ))}
        </div>
      </div>

      {(lastTranscript || commandStatus || error) && (
        <div role="status" aria-live="polite" className="text-xs bg-white rounded-xl p-3 border border-slate-200 space-y-1">
          {lastTranscript && (
            <p className="text-primary">
              <strong>Recognized:</strong> “{lastTranscript}”
            </p>
          )}
          {commandStatus && <p className="text-ink-main font-medium">{commandStatus}</p>}
          {error && <p className="text-semantic-warning font-medium">{error}</p>}
        </div>
      )}
    </section>
  );
}

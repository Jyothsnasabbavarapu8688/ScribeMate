import { useState, useRef, useCallback, useEffect } from 'react';

/**
 * Web Speech API Speech-to-Text hook with graceful fallback detection.
 */
export function useSpeechToText({ lang = 'en-IN', onResult } = {}) {
  const SpeechRecognition =
    typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null;

  const isSupported = Boolean(SpeechRecognition);
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState('');
  const recognitionRef = useRef(null);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
    }
    setIsListening(false);
  }, []);

  const startListening = useCallback(() => {
    setError('');
    if (!SpeechRecognition) {
      setError('Voice input is not supported in this browser. Please type your request below.');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = lang;
      recognition.interimResults = false;
      recognition.continuous = false;

      recognition.onstart = () => setIsListening(true);
      recognition.onresult = (event) => {
        const transcript = Array.from(event.results)
          .map((res) => res[0]?.transcript || '')
          .join(' ')
          .trim();
        if (transcript && onResult) {
          onResult(transcript);
        }
      };
      recognition.onerror = (event) => {
        setError(
          event.error === 'not-allowed'
            ? 'Microphone permission was denied. Please use the text input.'
            : 'Could not capture voice clearly. You can type or try again.'
        );
        setIsListening(false);
      };
      recognition.onend = () => setIsListening(false);

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setError('Voice recognition could not start. Please use text input.');
      setIsListening(false);
    }
  }, [SpeechRecognition, lang, onResult]);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  return { isSupported, isListening, error, startListening, stopListening };
}

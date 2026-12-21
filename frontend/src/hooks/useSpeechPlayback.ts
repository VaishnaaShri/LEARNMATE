import { useCallback, useEffect, useRef, useState } from 'react';
import type { SupportedLanguage } from '../types/learnmate';

export type SpeechStatus = 'idle' | 'playing' | 'paused' | 'unsupported';

interface SpeechOptions {
  language: SupportedLanguage;
  rate: number;
  onEnd?: () => void;
}

export function useSpeechPlayback() {
  const supported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    'SpeechSynthesisUtterance' in window;

  const [status, setStatus] = useState<SpeechStatus>(supported ? 'idle' : 'unsupported');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [statusNote, setStatusNote] = useState<string>('');
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const stop = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    utteranceRef.current = null;
    setStatus('idle');
    setActiveId(null);
    setStatusNote('Playback stopped.');
  }, [supported]);

  const speak = useCallback(
    (text: string, id: string, options: SpeechOptions) => {
      if (!supported) {
        setStatus('unsupported');
        setStatusNote('Browser speech synthesis is unavailable in this environment.');
        return;
      }

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      const voices = window.speechSynthesis.getVoices();
      const targetLang = options.language === 'ta' ? 'ta-IN' : 'en-IN';
      const fallbackLang = options.language === 'ta' ? 'ta' : 'en';

      const matchedVoice =
        voices.find((v) => v.lang.toLowerCase() === targetLang.toLowerCase()) ??
        voices.find((v) => v.lang.toLowerCase().startsWith(fallbackLang));

      if (matchedVoice) {
        utterance.voice = matchedVoice;
        utterance.lang = matchedVoice.lang;
        setStatusNote(`Reading aloud with ${matchedVoice.name}.`);
      } else {
        utterance.lang = targetLang;
        setStatusNote(
          options.language === 'ta'
            ? 'No dedicated Tamil voice pack detected; browser fallback voice used.'
            : 'Reading aloud using default browser voice.'
        );
      }

      utterance.rate = Math.min(1.6, Math.max(0.7, options.rate));
      utterance.onstart = () => {
        setStatus('playing');
        setActiveId(id);
      };
      utterance.onpause = () => setStatus('paused');
      utterance.onresume = () => setStatus('playing');
      utterance.onend = () => {
        setStatus('idle');
        setActiveId(null);
        utteranceRef.current = null;
        options.onEnd?.();
      };
      utterance.onerror = () => {
        setStatus('idle');
        setActiveId(null);
        utteranceRef.current = null;
        setStatusNote('Audio playback ended or was interrupted.');
      };

      utteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    },
    [supported]
  );

  const togglePause = useCallback(() => {
    if (!supported) return;
    if (status === 'playing') {
      window.speechSynthesis.pause();
      setStatus('paused');
      setStatusNote('Playback paused.');
    } else if (status === 'paused') {
      window.speechSynthesis.resume();
      setStatus('playing');
      setStatusNote('Playback resumed.');
    }
  }, [status, supported]);

  useEffect(() => {
    return () => {
      if (supported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [supported]);

  return {
    supported,
    status,
    activeId,
    statusNote,
    speak,
    togglePause,
    stop,
  };
}

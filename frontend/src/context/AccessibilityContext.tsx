import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  loadAccessibilityPreferences,
  saveAccessibilityPreferences,
} from '../services/learnMateApi';
import type {
  AccessibilityPreferences,
  PreviewDataState,
  SupportedLanguage,
} from '../types/learnmate';

interface AccessibilityContextValue {
  preferences: AccessibilityPreferences;
  language: SupportedLanguage;
  previewState: PreviewDataState;
  setPreviewState: (state: PreviewDataState) => void;
  updatePreferences: (patch: Partial<AccessibilityPreferences>) => Promise<void>;
  resetPreferences: () => Promise<void>;
  setLanguage: (lang: SupportedLanguage) => void;
  announce: (message: string) => void;
  liveMessage: string;
}

const AccessibilityContext = createContext<AccessibilityContextValue | null>(null);

export const AccessibilityProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [preferences, setPreferences] = useState<AccessibilityPreferences>(() =>
    loadAccessibilityPreferences()
  );
  const [previewState, setPreviewState] = useState<PreviewDataState>('normal');
  const [liveMessage, setLiveMessage] = useState('');

  // Reflect accessibility settings onto the root element so every component updates instantly.
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.contrast = preferences.contrastMode;
    root.dataset.spacing = preferences.lineSpacing;
    root.dataset.underlineLinks = preferences.underlineLinks ? 'true' : 'false';
    root.dataset.reducedMotion = preferences.reducedMotion ? 'true' : 'false';
    root.style.setProperty('--lm-font-scale', String(preferences.textScale));
    root.lang = preferences.preferredLanguage;

    if (preferences.contrastMode === 'high-dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [preferences]);

  const announce = useCallback((message: string) => {
    setLiveMessage('');
    window.requestAnimationFrame(() => {
      setLiveMessage(message);
    });
  }, []);

  const updatePreferences = useCallback(
    async (patch: Partial<AccessibilityPreferences>) => {
      setPreferences((current) => {
        const next = { ...current, ...patch };
        void saveAccessibilityPreferences(next);
        return next;
      });
    },
    []
  );

  const resetPreferences = useCallback(async () => {
    const defaults: AccessibilityPreferences = {
      contrastMode: 'standard',
      textScale: 1,
      lineSpacing: 'standard',
      preferredLanguage: 'en',
      underlineLinks: false,
      reducedMotion: false,
      autoReadOnChange: false,
      speechRate: 1,
      keyboardHintsVisible: true,
    };
    setPreferences(defaults);
    await saveAccessibilityPreferences(defaults);
    announce('Accessibility settings reset to default values.');
  }, [announce]);

  const setLanguage = useCallback(
    (lang: SupportedLanguage) => {
      void updatePreferences({ preferredLanguage: lang });
      announce(
        lang === 'ta'
          ? 'மொழி தமிழாக மாற்றப்பட்டது.'
          : 'Display language changed to English.'
      );
    },
    [announce, updatePreferences]
  );

  return (
    <AccessibilityContext.Provider
      value={{
        preferences,
        language: preferences.preferredLanguage,
        previewState,
        setPreviewState,
        updatePreferences,
        resetPreferences,
        setLanguage,
        announce,
        liveMessage,
      }}
    >
      {children}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      >
        {liveMessage}
      </div>
    </AccessibilityContext.Provider>
  );
};

export function useAccessibility(): AccessibilityContextValue {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) {
    throw new Error('useAccessibility must be used inside AccessibilityProvider');
  }
  return ctx;
}

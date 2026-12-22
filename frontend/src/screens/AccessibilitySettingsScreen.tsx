import React from 'react';
import { RotateCcw } from 'lucide-react';
import { useAccessibility } from '../context/AccessibilityContext';
import { BACKEND_INTEGRATION_INFO } from '../services/config';
import type {
  ContrastMode,
  PreviewDataState,
  SupportedLanguage,
  TextScale,
} from '../types/learnmate';

const CONTRAST_OPTIONS: Array<{
  value: ContrastMode;
  labelEn: string;
  labelTa: string;
  descEn: string;
  descTa: string;
}> = [
  {
    value: 'standard',
    labelEn: 'Standard Light',
    labelTa: 'நிலையான வெளிச்சம்',
    descEn: 'Balanced high-contrast light surface for everyday reading.',
    descTa: 'அன்றாட வாசிப்பிற்கு ஏற்ற தெளிவான வெளிச்சப் பின்னணி.',
  },
  {
    value: 'high-light',
    labelEn: 'High Contrast Light',
    labelTa: 'உயர்-மாறுபாடு வெளிச்சம்',
    descEn: 'Pure white background, black text, and crisp 2px borders.',
    descTa: 'தூய வெள்ளை பின்னணி, கருப்பு எழுத்து மற்றும் தடித்த எல்லைகள்.',
  },
  {
    value: 'high-dark',
    labelEn: 'High Contrast Dark',
    labelTa: 'உயர்-மாறுபாடு இருள்',
    descEn: 'Deep dark canvas with white text and high-visibility yellow focus rings.',
    descTa: 'கருமையான பின்னணி, வெள்ளை எழுத்து மற்றும் மஞ்சள் கவனம் குறியீடு.',
  },
];

const TEXT_SCALE_OPTIONS: Array<{ value: TextScale; label: string }> = [
  { value: 1, label: '100% (Default)' },
  { value: 1.15, label: '115% (Large)' },
  { value: 1.3, label: '130% (Extra Large)' },
  { value: 1.5, label: '150% (Maximum)' },
];

export const AccessibilitySettingsScreen: React.FC = () => {
  const {
    preferences,
    language,
    previewState,
    setPreviewState,
    updatePreferences,
    resetPreferences,
    announce,
  } = useAccessibility();
  const isTa = language === 'ta';
  const [backendHealth, setBackendHealth] = React.useState<'idle' | 'checking' | 'online' | 'offline'>('idle');

  const backendHealthLabel = {
    idle: '',
    checking: isTa ? 'இணைப்பைச் சரிபார்க்கிறது…' : 'Checking connection…',
    online: isTa ? 'FastAPI இணைக்கப்பட்டுள்ளது.' : 'FastAPI connected.',
    offline: isTa ? 'FastAPI சேவையகத்தை அணுக முடியவில்லை.' : 'FastAPI is unavailable. Start the backend and try again.',
  }[backendHealth];

  async function checkBackendHealth() {
    setBackendHealth('checking');
    try {
      const response = await fetch('/health', {
        cache: 'no-store',
        signal: AbortSignal.timeout(5000),
      });
      const isHealthy = response.ok && (await response.json())?.status === 'ok';
      setBackendHealth(isHealthy ? 'online' : 'offline');
    } catch {
      setBackendHealth('offline');
    }
  }

  const handleContrast = (mode: ContrastMode) => {
    void updatePreferences({ contrastMode: mode });
    announce(`Contrast mode set to ${mode}.`);
  };

  const handleTextScale = (scale: TextScale) => {
    void updatePreferences({ textScale: scale });
    announce(`Text size set to ${Math.round(scale * 100)} percent.`);
  };

  const handleLanguage = (lang: SupportedLanguage) => {
    void updatePreferences({ preferredLanguage: lang });
    announce(lang === 'ta' ? 'மொழி தமிழாக மாற்றப்பட்டது.' : 'Language set to English.');
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-3xl font-bold tracking-tight m-0" style={{ color: 'var(--lm-ink)' }}>
            {isTa ? 'அணுகல்தன்மை அமைப்புகள்' : 'Accessibility Settings'}
          </h1>
          <p className="text-base m-0 max-w-2xl" style={{ color: 'var(--lm-ink-secondary)' }}>
            {isTa
              ? 'எழுத்து அளவு, உயர்-மாறுபாடு, மொழி விருப்பம் மற்றும் விசைப்பலகை வழிசெலுத்தலை உங்கள் தேவைக்கேற்ப மாற்றவும்.'
              : 'Customize text size, contrast mode, reading spacing, language preference, and keyboard navigation hints. Changes apply immediately and save locally.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => void resetPreferences()}
          className="lm-btn-secondary inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm min-h-[42px] whitespace-nowrap self-start md:self-auto"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          <span>{isTa ? 'இயல்புநிலைக்கு மீட்டமை' : 'Reset Defaults'}</span>
        </button>
      </header>

      {/* Live Preview */}
      <section aria-labelledby="preview-sample-heading" className="lm-panel p-6 space-y-2">
        <h2 id="preview-sample-heading" className="text-sm font-semibold m-0" style={{ color: 'var(--lm-ink-muted)' }}>
          {isTa ? 'நேரடி வாசிப்பு மாதிரி' : 'Live Reading Preview'}
        </h2>
        <p className="text-base m-0 max-w-[68ch]" style={{ color: 'var(--lm-ink)' }}>
          {isTa
            ? 'ஓம் விதி: மாறாத வெப்பநிலையில் V = I × R ஆகும். 12 V மின்கலத்துடன் 6 Ω மின்தடையை இணைத்தால் 2 A மின்னோட்டம் பாயும்.'
            : 'Ohm’s Law: At constant temperature, V = I × R. Connecting a 12 V DC supply across a 6 Ω resistor produces a steady current of 2 A.'}
        </p>
      </section>

      {/* Contrast mode */}
      <section aria-labelledby="contrast-heading" className="lm-panel p-6 space-y-4">
        <h2 id="contrast-heading" className="text-lg font-semibold m-0" style={{ color: 'var(--lm-ink)' }}>
          {isTa ? 'காட்சி மாறுபாடு (Contrast Mode)' : 'Display Contrast'}
        </h2>
        <fieldset className="m-0 p-0 border-0 grid grid-cols-1 md:grid-cols-3 gap-3">
          <legend className="sr-only">Choose a contrast theme</legend>
          {CONTRAST_OPTIONS.map((opt) => {
            const selected = preferences.contrastMode === opt.value;
            return (
              <label
                key={opt.value}
                className="p-4 rounded-lg cursor-pointer space-y-1.5 flex flex-col"
                style={{
                  backgroundColor: selected ? 'var(--lm-accent-soft)' : 'var(--lm-surface-subtle)',
                  border: `var(--lm-border-width) solid ${
                    selected ? 'var(--lm-accent)' : 'var(--lm-border)'
                  }`,
                }}
              >
                <span className="flex items-center gap-2 font-semibold text-sm" style={{ color: 'var(--lm-ink)' }}>
                  <input
                    type="radio"
                    name="contrast-mode"
                    checked={selected}
                    onChange={() => handleContrast(opt.value)}
                    className="w-4 h-4 accent-[var(--lm-accent)]"
                  />
                  {isTa ? opt.labelTa : opt.labelEn}
                </span>
                <span className="text-xs" style={{ color: 'var(--lm-ink-secondary)' }}>
                  {isTa ? opt.descTa : opt.descEn}
                </span>
              </label>
            );
          })}
        </fieldset>
      </section>

      {/* Text Resize & Reading Comfort */}
      <section aria-labelledby="text-heading" className="lm-panel p-6 space-y-5">
        <h2 id="text-heading" className="text-lg font-semibold m-0" style={{ color: 'var(--lm-ink)' }}>
          {isTa ? 'எழுத்து அளவு & வாசிப்பு வசதி' : 'Text Resizing & Reading Comfort'}
        </h2>

        <fieldset className="m-0 p-0 border-0 space-y-2.5">
          <legend className="text-sm font-medium mb-1" style={{ color: 'var(--lm-ink)' }}>
            {isTa ? 'எழுத்து அளவு' : 'Base text scale'}
          </legend>
          <div className="flex flex-wrap gap-2">
            {TEXT_SCALE_OPTIONS.map((opt) => {
              const selected = preferences.textScale === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => handleTextScale(opt.value)}
                  className="px-4 py-2.5 rounded-md text-sm font-semibold min-h-[42px] lm-tabular"
                  style={{
                    backgroundColor: selected ? 'var(--lm-accent)' : 'var(--lm-surface-subtle)',
                    color: selected ? 'var(--lm-accent-ink)' : 'var(--lm-ink)',
                    border: `var(--lm-border-width) solid ${
                      selected ? 'var(--lm-accent)' : 'var(--lm-border)'
                    }`,
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <label
            className="flex items-start gap-3 p-4 rounded-md cursor-pointer"
            style={{
              backgroundColor: 'var(--lm-surface-subtle)',
              border: 'var(--lm-border-width) solid var(--lm-border)',
            }}
          >
            <input
              type="checkbox"
              checked={preferences.lineSpacing === 'generous'}
              onChange={(e) => {
                void updatePreferences({
                  lineSpacing: e.target.checked ? 'generous' : 'standard',
                });
                announce(
                  e.target.checked
                    ? 'Generous line and letter spacing enabled.'
                    : 'Standard spacing restored.'
                );
              }}
              className="w-4 h-4 mt-1 accent-[var(--lm-accent)]"
            />
            <span className="space-y-0.5">
              <span className="block text-sm font-semibold" style={{ color: 'var(--lm-ink)' }}>
                {isTa ? 'அதிக வரி இடைவெளி' : 'Generous line & letter spacing'}
              </span>
              <span className="block text-xs" style={{ color: 'var(--lm-ink-secondary)' }}>
                {isTa
                  ? 'குறைந்த பார்வை வாசிப்பிற்கு எழுத்துக்களுக்கு இடையில் அதிக இடைவெளி தருகிறது.'
                  : 'Increases line height and word spacing to reduce visual crowding.'}
              </span>
            </span>
          </label>

          <label
            className="flex items-start gap-3 p-4 rounded-md cursor-pointer"
            style={{
              backgroundColor: 'var(--lm-surface-subtle)',
              border: 'var(--lm-border-width) solid var(--lm-border)',
            }}
          >
            <input
              type="checkbox"
              checked={preferences.underlineLinks}
              onChange={(e) => {
                void updatePreferences({ underlineLinks: e.target.checked });
                announce(
                  e.target.checked ? 'Link underlines enabled.' : 'Link underlines set to default.'
                );
              }}
              className="w-4 h-4 mt-1 accent-[var(--lm-accent)]"
            />
            <span className="space-y-0.5">
              <span className="block text-sm font-semibold" style={{ color: 'var(--lm-ink)' }}>
                {isTa ? 'இணைப்புகளுக்கு எப்போதும் அடிக்கோடு' : 'Always underline links'}
              </span>
              <span className="block text-xs" style={{ color: 'var(--lm-ink-secondary)' }}>
                {isTa
                  ? 'நிறத்தை மட்டும் நம்பாமல் இணைப்புகளைத் தெளிவாக வேறுபடுத்துகிறது.'
                  : 'Ensures navigation links never rely on color alone.'}
              </span>
            </span>
          </label>

          <label
            className="flex items-start gap-3 p-4 rounded-md cursor-pointer"
            style={{
              backgroundColor: 'var(--lm-surface-subtle)',
              border: 'var(--lm-border-width) solid var(--lm-border)',
            }}
          >
            <input
              type="checkbox"
              checked={preferences.reducedMotion}
              onChange={(e) => {
                void updatePreferences({ reducedMotion: e.target.checked });
                announce(
                  e.target.checked ? 'Reduced motion enabled.' : 'Reduced motion disabled.'
                );
              }}
              className="w-4 h-4 mt-1 accent-[var(--lm-accent)]"
            />
            <span className="space-y-0.5">
              <span className="block text-sm font-semibold" style={{ color: 'var(--lm-ink)' }}>
                {isTa ? 'அசைவுகளைக் குறைக்கவும்' : 'Reduce motion'}
              </span>
              <span className="block text-xs" style={{ color: 'var(--lm-ink-secondary)' }}>
                {isTa
                  ? 'அனைத்து மாற்ற அசைவுகளையும் நிறுத்துகிறது.'
                  : 'Turns off UI transition animations across the application.'}
              </span>
            </span>
          </label>

          <label
            className="flex items-start gap-3 p-4 rounded-md cursor-pointer"
            style={{
              backgroundColor: 'var(--lm-surface-subtle)',
              border: 'var(--lm-border-width) solid var(--lm-border)',
            }}
          >
            <input
              type="checkbox"
              checked={preferences.keyboardHintsVisible}
              onChange={(e) => {
                void updatePreferences({ keyboardHintsVisible: e.target.checked });
                announce(
                  e.target.checked
                    ? 'Keyboard shortcut badges shown in sidebar.'
                    : 'Keyboard shortcut badges hidden in sidebar.'
                );
              }}
              className="w-4 h-4 mt-1 accent-[var(--lm-accent)]"
            />
            <span className="space-y-0.5">
              <span className="block text-sm font-semibold" style={{ color: 'var(--lm-ink)' }}>
                {isTa ? 'விசைப்பலகை குறுக்குவழி குறிப்புகளைக் காட்டு' : 'Show keyboard shortcut hints'}
              </span>
              <span className="block text-xs" style={{ color: 'var(--lm-ink-secondary)' }}>
                {isTa
                  ? 'பக்கப் பட்டியலில் Alt+1 போன்ற குறுக்குவழிகளைக் காட்டும்.'
                  : 'Displays Alt+1 through Alt+7 reminders beside sidebar links.'}
              </span>
            </span>
          </label>
        </div>
      </section>

      {/* Language & Audio Defaults */}
      <section aria-labelledby="lang-heading" className="lm-panel p-6 space-y-4">
        <h2 id="lang-heading" className="text-lg font-semibold m-0" style={{ color: 'var(--lm-ink)' }}>
          {isTa ? 'மொழி & ஒலி விருப்பங்கள்' : 'Language & Audio Preferences'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <span className="block text-sm font-medium" style={{ color: 'var(--lm-ink)' }}>
              {isTa ? 'விருப்ப மொழி' : 'Preferred interface & lesson language'}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                aria-pressed={language === 'en'}
                onClick={() => handleLanguage('en')}
                className="px-4 py-2.5 rounded-md text-sm font-semibold min-h-[42px]"
                style={{
                  backgroundColor: language === 'en' ? 'var(--lm-accent)' : 'var(--lm-surface-subtle)',
                  color: language === 'en' ? 'var(--lm-accent-ink)' : 'var(--lm-ink)',
                  border: `var(--lm-border-width) solid ${
                    language === 'en' ? 'var(--lm-accent)' : 'var(--lm-border)'
                  }`,
                }}
              >
                English
              </button>
              <button
                type="button"
                aria-pressed={language === 'ta'}
                onClick={() => handleLanguage('ta')}
                className="px-4 py-2.5 rounded-md text-sm font-semibold min-h-[42px]"
                style={{
                  backgroundColor: language === 'ta' ? 'var(--lm-accent)' : 'var(--lm-surface-subtle)',
                  color: language === 'ta' ? 'var(--lm-accent-ink)' : 'var(--lm-ink)',
                  border: `var(--lm-border-width) solid ${
                    language === 'ta' ? 'var(--lm-accent)' : 'var(--lm-border)'
                  }`,
                }}
              >
                தமிழ் (Tamil)
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="pref-speech-rate" className="block text-sm font-medium" style={{ color: 'var(--lm-ink)' }}>
              {isTa ? 'இயல்புநிலை ஒலி வாசிப்பு வேகம்' : 'Default speech playback rate'}
            </label>
            <select
              id="pref-speech-rate"
              value={preferences.speechRate}
              onChange={(e) => void updatePreferences({ speechRate: Number(e.target.value) })}
              className="lm-input w-full max-w-[200px] px-3.5 py-2.5 text-sm min-h-[42px] lm-tabular"
            >
              <option value={0.75}>0.75x — Slower</option>
              <option value={1}>1.0x — Normal</option>
              <option value={1.25}>1.25x — Faster</option>
              <option value={1.5}>1.5x — Rapid</option>
            </select>
          </div>
        </div>
      </section>

      {/* Keyboard Navigation Guide */}
      <section aria-labelledby="kbd-heading" className="lm-panel p-6 space-y-4">
        <h2 id="kbd-heading" className="text-lg font-semibold m-0" style={{ color: 'var(--lm-ink)' }}>
          {isTa ? 'விசைப்பலகை வழிசெலுத்தல்' : 'Keyboard Navigation Reference'}
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse min-w-[460px]">
            <caption className="sr-only">
              Keyboard shortcuts supported across LearnMate
            </caption>
            <thead>
              <tr style={{ borderBottom: 'var(--lm-border-width) solid var(--lm-border-strong)' }}>
                <th scope="col" className="text-left py-2 pr-4 font-semibold">
                  {isTa ? 'விசை' : 'Keys'}
                </th>
                <th scope="col" className="text-left py-2 font-semibold">
                  {isTa ? 'செயல்' : 'Navigation Action'}
                </th>
              </tr>
            </thead>
            <tbody>
              {[
                ['Tab / Shift+Tab', 'Move forward or backward through interactive controls'],
                ['Alt+1 – Alt+7', 'Jump directly to Dashboard, Materials, Learn, Assess, Adapt, Progress, or Accessibility'],
                ['Alt+L', 'Switch interface and notes between English and Tamil'],
                ['Alt+H', 'Open or close the keyboard shortcuts modal'],
                ['Escape', 'Close any open modal dialog and restore focus'],
              ].map(([key, action]) => (
                <tr key={key} style={{ borderBottom: '1px solid var(--lm-border)' }}>
                  <td className="py-2.5 pr-4">
                    <kbd
                      className="lm-mono text-xs px-2 py-1 rounded"
                      style={{ border: '1px solid var(--lm-border-strong)' }}
                    >
                      {key}
                    </kbd>
                  </td>
                  <td className="py-2.5" style={{ color: 'var(--lm-ink-secondary)' }}>
                    {action}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* UI State Preview & Planned Backend Contract */}
      <section aria-labelledby="integration-heading" className="lm-panel p-6 space-y-5">
        <div className="space-y-1">
          <h2 id="integration-heading" className="text-lg font-semibold m-0" style={{ color: 'var(--lm-ink)' }}>
            {isTa ? 'பின்புல ஒருங்கிணைப்பு & நிலை மாதிரி' : 'UI State Preview & Backend Readiness'}
          </h2>
          <p className="text-sm m-0" style={{ color: 'var(--lm-ink-secondary)' }}>
            {isTa
              ? 'Loading, Error, Empty நிலைகளைப் பரிசோதிக்கவும் மற்றும் திட்டமிடப்பட்ட FastAPI/Supabase அமைப்பைப் பார்க்கவும்.'
              : 'Preview loading, error, and empty states across screens, and inspect the planned FastAPI and Supabase architecture.'}
          </p>
        </div>

        <div className="space-y-2">
          <span className="block text-sm font-medium" style={{ color: 'var(--lm-ink)' }}>
            {isTa ? 'திரை நிலை மாதிரி (QA)' : 'Screen state preview'}
          </span>
          <div className="flex flex-wrap gap-2">
            {(['normal', 'loading', 'error', 'empty'] as PreviewDataState[]).map((mode) => {
              const selected = previewState === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    setPreviewState(mode);
                    announce(`UI state preview switched to ${mode}.`);
                  }}
                  className="px-4 py-2 rounded-md text-xs font-semibold capitalize min-h-[38px]"
                  style={{
                    backgroundColor: selected ? 'var(--lm-accent)' : 'var(--lm-surface-subtle)',
                    color: selected ? 'var(--lm-accent-ink)' : 'var(--lm-ink)',
                    border: `var(--lm-border-width) solid ${
                      selected ? 'var(--lm-accent)' : 'var(--lm-border)'
                    }`,
                  }}
                >
                  {mode}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 text-xs">
          <div className="lm-panel-subtle p-4 space-y-2">
            <p className="font-semibold m-0" style={{ color: 'var(--lm-ink)' }}>
              Planned Python FastAPI Service Layer
            </p>
            {import.meta.env.DEV && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={checkBackendHealth}
                  disabled={backendHealth === 'checking'}
                  className="lm-btn-secondary px-3 py-2 min-h-[42px] disabled:opacity-60"
                >
                  {isTa ? 'FastAPI இணைப்பைச் சரிபார்' : 'Check FastAPI connection'}
                </button>
                <p role="status" className="m-0" style={{ color: 'var(--lm-ink-secondary)' }}>
                  {backendHealthLabel}
                </p>
              </div>
            )}
            <p className="m-0" style={{ color: 'var(--lm-ink-secondary)' }}>
              Base URL: <span className="lm-mono">{BACKEND_INTEGRATION_INFO.apiBaseUrl}</span>
            </p>
            <ul className="list-disc pl-4 m-0 space-y-0.5 lm-mono" style={{ color: 'var(--lm-ink-secondary)' }}>
              {BACKEND_INTEGRATION_INFO.plannedEndpoints.slice(0, 6).map((ep) => (
                <li key={ep}>{ep}</li>
              ))}
            </ul>
          </div>

          <div className="lm-panel-subtle p-4 space-y-2">
            <p className="font-semibold m-0" style={{ color: 'var(--lm-ink)' }}>
              Planned Supabase (Auth, PostgreSQL, Storage)
            </p>
            <p className="m-0" style={{ color: 'var(--lm-ink-secondary)' }}>
              Configured: {BACKEND_INTEGRATION_INFO.supabaseConfigured ? 'Yes' : 'Not yet (demo mode)'} · Firebase not used.
            </p>
            <p className="m-0" style={{ color: 'var(--lm-ink-secondary)' }}>
              Buckets: <span className="lm-mono">{BACKEND_INTEGRATION_INFO.plannedStorageBuckets.join(', ')}</span>
            </p>
            <p className="m-0" style={{ color: 'var(--lm-ink-secondary)' }}>
              Tables: <span className="lm-mono">{BACKEND_INTEGRATION_INFO.plannedTables.join(', ')}</span>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

import React from 'react';
import { AlertCircle, Inbox, Info, RefreshCw } from 'lucide-react';
import type { SupportedLanguage } from '../../types/learnmate';

export const DemoNoticeBar: React.FC<{
  language: SupportedLanguage;
  detailEn?: string;
  detailTa?: string;
}> = ({ language, detailEn, detailTa }) => (
  <div
    role="note"
    className="flex flex-wrap items-start gap-2.5 px-4 py-3 text-sm lm-panel-subtle"
  >
    <Info
      className="w-4 h-4 shrink-0 mt-0.5"
      style={{ color: 'var(--lm-accent)' }}
      aria-hidden="true"
    />
    <p className="m-0 flex-1 min-w-[200px]" style={{ color: 'var(--lm-ink-secondary)' }}>
      <strong className="font-semibold" style={{ color: 'var(--lm-ink)' }}>
        {language === 'ta' ? 'மாதிரி தரவு: ' : 'Demonstration data: '}
      </strong>
      {language === 'ta'
        ? (detailTa ??
          'இந்தப் பக்கம் FastAPI மற்றும் Supabase இணைப்பிற்காக தயார் நிலையில் உள்ள மாதிரி உள்ளடக்கத்தைக் காட்டுகிறது.')
        : (detailEn ??
          'Showing structured demonstration records prepared for integration with the planned Python FastAPI and Supabase backend. AI processing is not yet live.')}
    </p>
  </div>
);

export const LoadingSkeleton: React.FC<{
  label?: string;
  rows?: number;
}> = ({ label = 'Loading content...', rows = 4 }) => (
  <div
    role="status"
    aria-live="polite"
    aria-busy="true"
    className="space-y-4 py-2"
  >
    <span className="sr-only">{label}</span>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {[0, 1, 2].map((idx) => (
        <div
          key={idx}
          className="lm-panel p-5 space-y-3"
          aria-hidden="true"
        >
          <div
            className="h-3.5 w-28 rounded"
            style={{ backgroundColor: 'var(--lm-surface-hover)' }}
          />
          <div
            className="h-7 w-20 rounded"
            style={{ backgroundColor: 'var(--lm-surface-hover)' }}
          />
          <div
            className="h-3 w-full rounded"
            style={{ backgroundColor: 'var(--lm-surface-subtle)' }}
          />
        </div>
      ))}
    </div>
    <div className="lm-panel p-5 space-y-3" aria-hidden="true">
      {Array.from({ length: rows }).map((_, idx) => (
        <div
          key={idx}
          className="h-10 w-full rounded"
          style={{ backgroundColor: 'var(--lm-surface-subtle)' }}
        />
      ))}
    </div>
  </div>
);

export const ErrorBanner: React.FC<{
  title: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
}> = ({ title, message, onRetry, retryLabel = 'Retry request' }) => (
  <div
    role="alert"
    className="p-5 rounded-lg flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
    style={{
      backgroundColor: 'var(--lm-danger-bg)',
      border: 'var(--lm-border-width) solid var(--lm-danger-border)',
      color: 'var(--lm-danger)',
    }}
  >
    <div className="flex items-start gap-3">
      <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
      <div className="space-y-1">
        <h2 className="text-base font-semibold m-0">{title}</h2>
        <p className="text-sm m-0">{message}</p>
      </div>
    </div>
    {onRetry && (
      <button
        type="button"
        onClick={onRetry}
        className="lm-btn-secondary inline-flex items-center justify-center gap-2 px-4 py-2 text-sm whitespace-nowrap shrink-0 min-h-[42px]"
      >
        <RefreshCw className="w-4 h-4" aria-hidden="true" />
        <span>{retryLabel}</span>
      </button>
    )}
  </div>
);

export const EmptyState: React.FC<{
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ title, description, actionLabel, onAction }) => (
  <div className="lm-panel p-8 text-center flex flex-col items-center gap-3">
    <div
      className="w-11 h-11 rounded-full flex items-center justify-center"
      style={{
        backgroundColor: 'var(--lm-surface-subtle)',
        color: 'var(--lm-ink-secondary)',
      }}
    >
      <Inbox className="w-5 h-5" aria-hidden="true" />
    </div>
    <h2 className="text-lg font-semibold m-0" style={{ color: 'var(--lm-ink)' }}>
      {title}
    </h2>
    <p
      className="text-sm m-0 max-w-md"
      style={{ color: 'var(--lm-ink-secondary)' }}
    >
      {description}
    </p>
    {actionLabel && onAction && (
      <button
        type="button"
        onClick={onAction}
        className="lm-btn-primary mt-2 px-5 py-2.5 text-sm min-h-[42px] whitespace-nowrap"
      >
        {actionLabel}
      </button>
    )}
  </div>
);

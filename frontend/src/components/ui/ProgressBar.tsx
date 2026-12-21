import React from 'react';

interface ProgressBarProps {
  label: string;
  value: number;
  max?: number;
  showValue?: boolean;
  tone?: 'accent' | 'success' | 'warning';
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  label,
  value,
  max = 100,
  showValue = true,
  tone = 'accent',
}) => {
  const clamped = Math.max(0, Math.min(max, value));
  const percent = Math.round((clamped / max) * 100);

  const fillColor =
    tone === 'success'
      ? 'var(--lm-success)'
      : tone === 'warning'
        ? 'var(--lm-warning)'
        : 'var(--lm-accent)';

  return (
    <div className="w-full space-y-1.5">
      <div className="flex items-center justify-between gap-2 text-sm">
        <span className="font-medium" style={{ color: 'var(--lm-ink)' }}>
          {label}
        </span>
        {showValue && (
          <span
            className="lm-tabular font-semibold text-sm"
            style={{ color: 'var(--lm-ink-secondary)' }}
          >
            {percent}%
          </span>
        )}
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2.5 w-full rounded-sm overflow-hidden"
        style={{
          backgroundColor: 'var(--lm-surface-subtle)',
          border: '1px solid var(--lm-border)',
        }}
      >
        <div
          className="h-full"
          style={{
            width: `${percent}%`,
            backgroundColor: fillColor,
            transition: 'width 200ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        />
      </div>
    </div>
  );
};

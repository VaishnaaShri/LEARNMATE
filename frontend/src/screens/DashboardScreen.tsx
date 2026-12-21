import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { useAccessibility } from '../context/AccessibilityContext';
import { CORE_LEARNING_FLOW, TEACHING_METHOD_LABELS } from '../data/demoData';
import { fetchDashboardSummary } from '../services/learnMateApi';
import type { LearnerProgressSummary, ScreenId, TopicId } from '../types/learnmate';
import { ProgressBar } from '../components/ui/ProgressBar';
import {
  DemoNoticeBar,
  EmptyState,
  ErrorBanner,
  LoadingSkeleton,
} from '../components/ui/StateFeedback';

interface DashboardScreenProps {
  onNavigate: (screen: ScreenId, topicId?: TopicId) => void;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({ onNavigate }) => {
  const { language, previewState, setPreviewState } = useAccessibility();
  const isTa = language === 'ta';

  const [summary, setSummary] = useState<LearnerProgressSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetchDashboardSummary();
      setSummary(response.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load dashboard summary.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const effectiveLoading = previewState === 'loading' || loading;
  const effectiveError =
    previewState === 'error'
      ? isTa
        ? 'FastAPI சேவையகத்தைத் தொடர்பு கொள்ள முடியவில்லை (மாதிரி பிழைக் காட்சி).'
        : 'Preview error: Unable to reach the FastAPI dashboard endpoint. Check your connection or switch preview mode back to Normal.'
      : error;

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <p className="text-sm font-medium m-0" style={{ color: 'var(--lm-ink-muted)' }}>
          {summary?.termLabel ?? (isTa ? 'பருவம் 1 · அடிப்படை மின் பொறியியல்' : 'Semester 1 · Basic Electrical Engineering')}
        </p>
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div className="space-y-1.5">
            <h1 className="text-3xl font-bold tracking-tight m-0" style={{ color: 'var(--lm-ink)' }}>
              {isTa ? 'மாணவர் முகப்பு' : 'Student Dashboard'}
            </h1>
            <p className="text-base m-0 max-w-2xl" style={{ color: 'var(--lm-ink-secondary)' }}>
              {isTa
                ? 'உங்கள் பாடத் தேர்ச்சி, சமீபத்திய கற்றல் அமர்வுகள் மற்றும் அடுத்த பரிந்துரைக்கப்பட்ட படியை இங்கே காணலாம்.'
                : 'Track your topic mastery, revisit recent study sessions, and move step-by-step through the core engineering learning flow.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('learn', 'parallel-circuits')}
            className="lm-btn-primary inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm min-h-[44px] whitespace-nowrap self-start md:self-auto"
          >
            <span>{isTa ? 'கற்றலைத் தொடரவும்' : 'Continue Learning'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </header>

      <DemoNoticeBar language={language} />

      {effectiveLoading && <LoadingSkeleton label="Loading student dashboard" rows={4} />}

      {!effectiveLoading && effectiveError && (
        <ErrorBanner
          title={isTa ? 'முகப்புத் தரவை ஏற்ற முடியவில்லை' : 'Could not load dashboard'}
          message={effectiveError}
          onRetry={() => {
            if (previewState === 'error') setPreviewState('normal');
            void loadData();
          }}
        />
      )}

      {!effectiveLoading && !effectiveError && (previewState === 'empty' || !summary) && (
        <EmptyState
          title={isTa ? 'இன்னும் கற்றல் செயல்பாடு இல்லை' : 'No learning activity yet'}
          description={
            isTa
              ? 'உங்கள் முதல் PDF அல்லது பலகைப் புகைப்படத்தை பதிவேற்றி கற்றலைத் தொடங்குங்கள்.'
              : 'Upload your first lecture PDF or board photograph in the Material Library to start tracking topic progress.'
          }
          actionLabel={isTa ? 'பாடப் பொருளைப் பதிவேற்று' : 'Open Material Library'}
          onAction={() => onNavigate('materials')}
        />
      )}

      {!effectiveLoading && !effectiveError && previewState !== 'empty' && summary && (
        <>
          {/* Summary metrics strip */}
          <section aria-label={isTa ? 'கற்றல் சுருக்க அளவுகள்' : 'Learning summary metrics'}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="lm-panel p-5 space-y-1">
                <p className="text-xs font-medium m-0" style={{ color: 'var(--lm-ink-muted)' }}>
                  {isTa ? 'மொத்த தேர்ச்சி' : 'Overall Mastery'}
                </p>
                <p className="text-3xl font-bold lm-tabular m-0" style={{ color: 'var(--lm-ink)' }}>
                  {summary.overallMasteryPercent}%
                </p>
                <p className="text-xs m-0" style={{ color: 'var(--lm-ink-secondary)' }}>
                  {isTa ? '3 முதல் ஆண்டு தலைப்புகள்' : 'Across 3 core topics'}
                </p>
              </div>
              <div className="lm-panel p-5 space-y-1">
                <p className="text-xs font-medium m-0" style={{ color: 'var(--lm-ink-muted)' }}>
                  {isTa ? 'இந்த வார படிப்பு நேரம்' : 'Study Time This Week'}
                </p>
                <p className="text-3xl font-bold lm-tabular m-0" style={{ color: 'var(--lm-ink)' }}>
                  {summary.studyMinutesThisWeek} min
                </p>
                <p className="text-xs m-0" style={{ color: 'var(--lm-ink-secondary)' }}>
                  {isTa ? 'கடந்த 7 நாட்கள்' : 'Recorded in last 7 days'}
                </p>
              </div>
              <div className="lm-panel p-5 space-y-1">
                <p className="text-xs font-medium m-0" style={{ color: 'var(--lm-ink-muted)' }}>
                  {isTa ? 'முடிந்த மதிப்பீடுகள்' : 'Assessments Completed'}
                </p>
                <p className="text-3xl font-bold lm-tabular m-0" style={{ color: 'var(--lm-ink)' }}>
                  {summary.completedAssessmentsCount}
                </p>
                <p className="text-xs m-0" style={{ color: 'var(--lm-ink-secondary)' }}>
                  {isTa ? 'அடிப்படை முதல் மேம்பட்ட நிலை' : 'Basic, intermediate & advanced'}
                </p>
              </div>
              <div className="lm-panel p-5 space-y-1">
                <p className="text-xs font-medium m-0" style={{ color: 'var(--lm-ink-muted)' }}>
                  {isTa ? 'தீர்க்கப்பட்ட தவறான புரிதல்கள்' : 'Misconceptions Resolved'}
                </p>
                <p className="text-3xl font-bold lm-tabular m-0" style={{ color: 'var(--lm-ink)' }}>
                  {summary.resolvedMisconceptionsCount}/{summary.totalMisconceptionsCount}
                </p>
                <p className="text-xs m-0" style={{ color: 'var(--lm-ink-secondary)' }}>
                  {summary.totalMisconceptionsCount - summary.resolvedMisconceptionsCount > 0
                    ? isTa
                      ? 'தகவமைப்பு மறுஆய்வு நிலுவையில் உள்ளது'
                      : 'Open items ready in Adapt'
                    : isTa
                      ? 'அனைத்தும் தீர்க்கப்பட்டன'
                      : 'All current items clarified'}
                </p>
              </div>
            </div>
          </section>

          {/* Core learning flow */}
          <section aria-labelledby="flow-heading" className="lm-panel p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <h2 id="flow-heading" className="text-lg font-semibold m-0" style={{ color: 'var(--lm-ink)' }}>
                {isTa ? 'மையக் கற்றல் வழிமுறை' : 'Core Learning Flow'}
              </h2>
              <span className="text-xs" style={{ color: 'var(--lm-ink-muted)' }}>
                {isTa ? 'எந்தப் படியையும் தேர்ந்தெடுத்துத் தொடங்கவும்' : 'Select any stage to open its workspace'}
              </span>
            </div>
            <ol className="list-none p-0 m-0 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {CORE_LEARNING_FLOW.map((step, index) => (
                <li key={step.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate(step.screen)}
                    className="w-full h-full text-left px-3 py-2.5 rounded-md min-h-[48px] flex flex-col justify-between gap-1 transition-colors"
                    style={{
                      backgroundColor: 'var(--lm-surface-subtle)',
                      border: 'var(--lm-border-width) solid var(--lm-border)',
                      color: 'var(--lm-ink)',
                    }}
                  >
                    <span className="lm-mono text-xs" style={{ color: 'var(--lm-ink-muted)' }}>
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="text-xs sm:text-sm font-medium leading-snug">
                      {isTa ? step.label.ta : step.label.en}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </section>

          {/* Topic-wise progress */}
          <section aria-labelledby="topics-heading" className="space-y-4">
            <div className="flex items-end justify-between gap-4">
              <h2 id="topics-heading" className="text-xl font-semibold m-0" style={{ color: 'var(--lm-ink)' }}>
                {isTa ? 'தலைப்பு வாரியான முன்னேற்றம்' : 'Topic-Wise Progress'}
              </h2>
              <button
                type="button"
                data-link-style="true"
                onClick={() => onNavigate('progress')}
                className="text-sm font-semibold underline-offset-4 hover:underline whitespace-nowrap"
                style={{ color: 'var(--lm-accent)' }}
              >
                {isTa ? 'விரிவான பகுப்பாய்வு' : 'View full progress'}
              </button>
            </div>

            <div className="lm-panel divide-y" style={{ borderColor: 'var(--lm-border)' }}>
              {summary.topicProgress.map((topic) => {
                const tone =
                  topic.masteryPercent >= 80
                    ? 'success'
                    : topic.masteryPercent >= 60
                      ? 'accent'
                      : 'warning';
                return (
                  <article
                    key={topic.topicId}
                    className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center gap-5"
                    style={{ borderColor: 'var(--lm-border)' }}
                  >
                    <div className="flex-1 min-w-0 space-y-3">
                      <div className="space-y-1">
                        <h3 className="text-lg font-semibold m-0" style={{ color: 'var(--lm-ink)' }}>
                          {isTa ? topic.title.ta : topic.title.en}
                        </h3>
                        <p className="text-xs m-0 flex flex-wrap items-center gap-x-2 gap-y-1" style={{ color: 'var(--lm-ink-muted)' }}>
                          <span>
                            {topic.lessonsCompleted}/{topic.lessonsTotal}{' '}
                            {isTa ? 'பாடப் பகுதிகள்' : 'sections completed'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="lm-tabular">
                            {isTa ? 'கடைசி மதிப்பெண்' : 'Last quiz'}: {topic.lastScorePercent}%
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {isTa ? 'விளக்க முறை' : 'Best method'}:{' '}
                            {isTa
                              ? TEACHING_METHOD_LABELS[topic.preferredMethod].ta
                              : TEACHING_METHOD_LABELS[topic.preferredMethod].en}
                          </span>
                        </p>
                      </div>

                      <ProgressBar
                        label={isTa ? 'கருத்துத் தேர்ச்சி' : 'Concept mastery'}
                        value={topic.masteryPercent}
                        tone={tone}
                      />

                      {topic.openMisconceptions > 0 && (
                        <p
                          className="text-xs font-medium m-0 inline-flex items-center gap-1.5"
                          style={{ color: 'var(--lm-warning)' }}
                        >
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>
                            {isTa
                              ? `${topic.openMisconceptions} திறந்த தவறான புரிதல் — தகவமைப்பு மறுஆய்வுக்குத் தயார்`
                              : `${topic.openMisconceptions} open misconception flagged for adaptive review`}
                          </span>
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onNavigate('learn', topic.topicId)}
                        className="lm-btn-primary px-4 py-2 text-sm min-h-[42px] whitespace-nowrap"
                      >
                        {isTa ? 'கற்றல்' : 'Open Lesson'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigate('assess', topic.topicId)}
                        className="lm-btn-secondary px-4 py-2 text-sm min-h-[42px] whitespace-nowrap"
                      >
                        {isTa ? 'மதிப்பீடு' : 'Take Quiz'}
                      </button>
                      {topic.openMisconceptions > 0 && (
                        <button
                          type="button"
                          onClick={() => onNavigate('adapt', topic.topicId)}
                          className="lm-btn-secondary px-4 py-2 text-sm min-h-[42px] whitespace-nowrap"
                        >
                          {isTa ? 'தகவமைப்பு' : 'Adapt'}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* Recent learning sessions table */}
          <section aria-labelledby="sessions-heading" className="space-y-4">
            <h2 id="sessions-heading" className="text-xl font-semibold m-0" style={{ color: 'var(--lm-ink)' }}>
              {isTa ? 'சமீபத்திய கற்றல் அமர்வுகள்' : 'Recent Learning Sessions'}
            </h2>
            <div className="lm-panel overflow-x-auto">
              <table className="w-full text-sm border-collapse min-w-[640px]">
                <caption className="sr-only">
                  {isTa ? 'சமீபத்திய கற்றல் அமர்வுகளின் பட்டியல்' : 'Recent student learning sessions with date, duration, and outcome'}
                </caption>
                <thead>
                  <tr
                    style={{
                      backgroundColor: 'var(--lm-surface-subtle)',
                      borderBottom: 'var(--lm-border-width) solid var(--lm-border)',
                    }}
                  >
                    <th scope="col" className="text-left py-3 px-4 font-semibold">
                      {isTa ? 'தலைப்பு' : 'Topic'}
                    </th>
                    <th scope="col" className="text-left py-3 px-4 font-semibold">
                      {isTa ? 'செயல்பாடு' : 'Activity'}
                    </th>
                    <th scope="col" className="text-left py-3 px-4 font-semibold">
                      {isTa ? 'முடிவு' : 'Outcome'}
                    </th>
                    <th scope="col" className="text-right py-3 px-4 font-semibold">
                      {isTa ? 'நேரம்' : 'Duration'}
                    </th>
                    <th scope="col" className="text-right py-3 px-4 font-semibold">
                      {isTa ? 'தேதி' : 'Date'}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {summary.recentSessions.map((session) => (
                    <tr
                      key={session.id}
                      style={{ borderBottom: '1px solid var(--lm-border)' }}
                    >
                      <td className="py-3 px-4 font-medium" style={{ color: 'var(--lm-ink)' }}>
                        {isTa ? session.topicTitle.ta : session.topicTitle.en}
                      </td>
                      <td className="py-3 px-4" style={{ color: 'var(--lm-ink-secondary)' }}>
                        {isTa ? session.activityLabel.ta : session.activityLabel.en}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className="inline-flex items-center gap-1.5 font-medium"
                          style={{
                            color:
                              session.status === 'completed'
                                ? 'var(--lm-success)'
                                : session.status === 'needs-review'
                                  ? 'var(--lm-warning)'
                                  : 'var(--lm-ink-secondary)',
                          }}
                        >
                          {session.status === 'completed' && (
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          )}
                          {session.status === 'needs-review' && (
                            <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          )}
                          {session.status === 'in-progress' && (
                            <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          )}
                          <span>{isTa ? session.outcome.ta : session.outcome.en}</span>
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right lm-tabular" style={{ color: 'var(--lm-ink-secondary)' }}>
                        {session.durationMinutes} min
                      </td>
                      <td className="py-3 px-4 text-right lm-mono text-xs" style={{ color: 'var(--lm-ink-muted)' }}>
                        {session.occurredAt}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
};

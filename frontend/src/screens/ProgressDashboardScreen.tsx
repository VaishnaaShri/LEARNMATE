import React, { useCallback, useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { useAccessibility } from '../context/AccessibilityContext';
import { TEACHING_METHOD_LABELS } from '../data/demoData';
import { exportProgressCsv, fetchProgressSummary } from '../services/learnMateApi';
import type { LearnerProgressSummary, ScreenId, TopicId } from '../types/learnmate';
import { ProgressBar } from '../components/ui/ProgressBar';
import {
  DemoNoticeBar,
  EmptyState,
  ErrorBanner,
  LoadingSkeleton,
} from '../components/ui/StateFeedback';

interface ProgressDashboardScreenProps {
  onNavigate: (screen: ScreenId, topicId?: TopicId) => void;
}

export const ProgressDashboardScreen: React.FC<ProgressDashboardScreenProps> = ({
  onNavigate,
}) => {
  const { language, previewState, setPreviewState, announce } = useAccessibility();
  const isTa = language === 'ta';

  const [summary, setSummary] = useState<LearnerProgressSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [masteryView, setMasteryView] = useState<'bars' | 'table'>('bars');

  const loadProgress = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetchProgressSummary();
      setSummary(response.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load progress data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProgress();
  }, [loadProgress]);

  const handleExportCsv = () => {
    if (!summary) return;
    const csv = exportProgressCsv(summary);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'learnmate-progress-demo.csv';
    link.click();
    URL.revokeObjectURL(url);
    announce(
      isTa
        ? 'முன்னேற்ற CSV கோப்பு பதிவிறக்கம் செய்யப்பட்டது.'
        : 'Progress summary downloaded as CSV.'
    );
  };

  const effectiveLoading = previewState === 'loading' || loading;
  const effectiveError =
    previewState === 'error'
      ? isTa
        ? 'முன்னேற்றத் தரவை ஏற்ற முடியவில்லை (மாதிரி பிழைக் காட்சி).'
        : 'Preview error: Unable to load learner progress analytics from the FastAPI endpoint.'
      : error;

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-3xl font-bold tracking-tight m-0" style={{ color: 'var(--lm-ink)' }}>
            {isTa ? 'முன்னேற்றப் பலகை' : 'Progress Dashboard'}
          </h1>
          <p className="text-base m-0 max-w-2xl" style={{ color: 'var(--lm-ink-secondary)' }}>
            {isTa
              ? 'கருத்துத் தேர்ச்சி, மதிப்பீட்டு வரலாறு மற்றும் ஒவ்வொரு கற்பித்தல் முறையின் செயல்திறனைக் கண்காணிக்கவும்.'
              : 'Review concept mastery across engineering topics, browse full assessment history, and compare teaching-method effectiveness.'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          disabled={!summary || effectiveLoading || Boolean(effectiveError)}
          className="lm-btn-secondary inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm min-h-[42px] whitespace-nowrap self-start md:self-auto"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          <span>{isTa ? 'CSV பதிவிறக்கு' : 'Export CSV'}</span>
        </button>
      </header>

      <DemoNoticeBar language={language} />

      {effectiveLoading && <LoadingSkeleton label="Loading progress dashboard" rows={4} />}

      {!effectiveLoading && effectiveError && (
        <ErrorBanner
          title={isTa ? 'முன்னேற்றத் தரவு ஏற்றப்படவில்லை' : 'Could not load progress'}
          message={effectiveError}
          onRetry={() => {
            if (previewState === 'error') setPreviewState('normal');
            void loadProgress();
          }}
        />
      )}

      {!effectiveLoading && !effectiveError && (previewState === 'empty' || !summary) && (
        <EmptyState
          title={isTa ? 'இன்னும் முன்னேற்றத் தரவு இல்லை' : 'No progress history yet'}
          description={
            isTa
              ? 'மதிப்பீடு அல்லது பாடத்தை முடித்தவுடன் உங்கள் தேர்ச்சி மற்றும் வரலாறு இங்கே தோன்றும்.'
              : 'Complete a lesson or assessment to populate your mastery meters, quiz log, and teaching-method insights.'
          }
          actionLabel={isTa ? 'மதிப்பீட்டைத் தொடங்கு' : 'Start an Assessment'}
          onAction={() => onNavigate('assess')}
        />
      )}

      {!effectiveLoading && !effectiveError && previewState !== 'empty' && summary && (
        <>
          {/* Concept Mastery */}
          <section aria-labelledby="mastery-heading" className="lm-panel p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <h2 id="mastery-heading" className="text-xl font-semibold m-0" style={{ color: 'var(--lm-ink)' }}>
                  {isTa ? 'கருத்துத் தேர்ச்சி' : 'Concept Mastery'}
                </h2>
                <p className="text-xs m-0" style={{ color: 'var(--lm-ink-muted)' }}>
                  {isTa
                    ? 'திரை வாசிப்பான் வசதிக்காக வரைபடம் அல்லது அட்டவணை வடிவைத் தேர்ந்தெடுக்கலாம்.'
                    : 'Toggle between visual progress bars and a screen-reader optimized data table.'}
                </p>
              </div>
              <div
                role="group"
                aria-label={isTa ? 'தேர்ச்சி காட்சி முறை' : 'Mastery display format'}
                className="inline-flex rounded-md overflow-hidden self-start"
                style={{ border: 'var(--lm-border-width) solid var(--lm-border-strong)' }}
              >
                <button
                  type="button"
                  aria-pressed={masteryView === 'bars'}
                  onClick={() => setMasteryView('bars')}
                  className="px-3 py-1.5 text-xs font-semibold min-h-[38px]"
                  style={{
                    backgroundColor:
                      masteryView === 'bars' ? 'var(--lm-accent)' : 'var(--lm-surface)',
                    color:
                      masteryView === 'bars' ? 'var(--lm-accent-ink)' : 'var(--lm-ink)',
                  }}
                >
                  {isTa ? 'பட்டைகள்' : 'Bars'}
                </button>
                <button
                  type="button"
                  aria-pressed={masteryView === 'table'}
                  onClick={() => setMasteryView('table')}
                  className="px-3 py-1.5 text-xs font-semibold min-h-[38px]"
                  style={{
                    backgroundColor:
                      masteryView === 'table' ? 'var(--lm-accent)' : 'var(--lm-surface)',
                    color:
                      masteryView === 'table' ? 'var(--lm-accent-ink)' : 'var(--lm-ink)',
                  }}
                >
                  {isTa ? 'அட்டவணை' : 'Table'}
                </button>
              </div>
            </div>

            {masteryView === 'bars' ? (
              <div className="space-y-5">
                {summary.topicProgress.map((topic) => (
                  <div key={topic.topicId} className="space-y-1.5">
                    <ProgressBar
                      label={isTa ? topic.title.ta : topic.title.en}
                      value={topic.masteryPercent}
                      tone={
                        topic.masteryPercent >= 80
                          ? 'success'
                          : topic.masteryPercent >= 60
                            ? 'accent'
                            : 'warning'
                      }
                    />
                    <p className="text-xs m-0" style={{ color: 'var(--lm-ink-muted)' }}>
                      {topic.lessonsCompleted}/{topic.lessonsTotal}{' '}
                      {isTa ? 'பாடங்கள்' : 'sections'} ·{' '}
                      <span className="lm-tabular">
                        {isTa ? 'கடைசி மதிப்பெண்' : 'Last score'}: {topic.lastScorePercent}%
                      </span>{' '}
                      · {isTa ? 'சிறந்த முறை' : 'Preferred'}:{' '}
                      {isTa
                        ? TEACHING_METHOD_LABELS[topic.preferredMethod].ta
                        : TEACHING_METHOD_LABELS[topic.preferredMethod].en}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse min-w-[540px]">
                  <caption className="sr-only">
                    Topic concept mastery percentages and preferred teaching methods
                  </caption>
                  <thead>
                    <tr style={{ borderBottom: 'var(--lm-border-width) solid var(--lm-border-strong)' }}>
                      <th scope="col" className="text-left py-2.5 pr-4 font-semibold">
                        {isTa ? 'தலைப்பு' : 'Topic'}
                      </th>
                      <th scope="col" className="text-right py-2.5 px-3 font-semibold">
                        {isTa ? 'தேர்ச்சி' : 'Mastery'}
                      </th>
                      <th scope="col" className="text-right py-2.5 px-3 font-semibold">
                        {isTa ? 'கடைசி மதிப்பெண்' : 'Last Quiz'}
                      </th>
                      <th scope="col" className="text-right py-2.5 px-3 font-semibold">
                        {isTa ? 'திறந்த சிரமம்' : 'Open Issues'}
                      </th>
                      <th scope="col" className="text-left py-2.5 pl-4 font-semibold">
                        {isTa ? 'சிறந்த முறை' : 'Preferred Method'}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.topicProgress.map((topic) => (
                      <tr
                        key={topic.topicId}
                        style={{ borderBottom: '1px solid var(--lm-border)' }}
                      >
                        <td className="py-2.5 pr-4 font-medium">
                          {isTa ? topic.title.ta : topic.title.en}
                        </td>
                        <td className="py-2.5 px-3 text-right lm-tabular font-semibold">
                          {topic.masteryPercent}%
                        </td>
                        <td className="py-2.5 px-3 text-right lm-tabular">
                          {topic.lastScorePercent}%
                        </td>
                        <td className="py-2.5 px-3 text-right lm-tabular">
                          {topic.openMisconceptions}
                        </td>
                        <td className="py-2.5 pl-4" style={{ color: 'var(--lm-ink-secondary)' }}>
                          {isTa
                            ? TEACHING_METHOD_LABELS[topic.preferredMethod].ta
                            : TEACHING_METHOD_LABELS[topic.preferredMethod].en}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Teaching-Method Effectiveness */}
          <section aria-labelledby="methods-heading" className="lm-panel p-6 space-y-4">
            <div className="space-y-1">
              <h2 id="methods-heading" className="text-xl font-semibold m-0" style={{ color: 'var(--lm-ink)' }}>
                {isTa ? 'கற்பித்தல் முறை செயல்திறன்' : 'Teaching-Method Effectiveness'}
              </h2>
              <p className="text-sm m-0" style={{ color: 'var(--lm-ink-secondary)' }}>
                {isTa
                  ? 'மறுமதிப்பீட்டிற்குப் பிறகு மதிப்பெண் உயர்வின் அடிப்படையில் எந்த விளக்க முறை சிறப்பாக உதவியது என்பதைக் காட்டுகிறது (மாதிரி பகுப்பாய்வு).'
                  : 'Demonstration comparison showing average reassessment improvement and retention across each explanation style.'}
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse min-w-[640px]">
                <caption className="sr-only">
                  Comparison of teaching method effectiveness using demonstration learner data
                </caption>
                <thead>
                  <tr
                    style={{
                      backgroundColor: 'var(--lm-surface-subtle)',
                      borderBottom: 'var(--lm-border-width) solid var(--lm-border)',
                    }}
                  >
                    <th scope="col" className="text-left py-3 px-4 font-semibold">
                      {isTa ? 'விளக்க முறை' : 'Teaching Method'}
                    </th>
                    <th scope="col" className="text-right py-3 px-4 font-semibold">
                      {isTa ? 'அமர்வுகள்' : 'Sessions'}
                    </th>
                    <th scope="col" className="text-right py-3 px-4 font-semibold">
                      {isTa ? 'சராசரி முன்னேற்றம்' : 'Avg. Reassessment Gain'}
                    </th>
                    <th scope="col" className="text-right py-3 px-4 font-semibold">
                      {isTa ? 'நினைவுத்திறன்' : 'Retention'}
                    </th>
                    <th scope="col" className="text-left py-3 px-4 font-semibold">
                      {isTa ? 'சிறப்பாகப் பொருந்தும் தலைப்பு' : 'Best For'}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {summary.teachingMethodMetrics.map((metric) => (
                    <tr
                      key={metric.method}
                      style={{ borderBottom: '1px solid var(--lm-border)' }}
                    >
                      <td className="py-3 px-4 font-semibold" style={{ color: 'var(--lm-ink)' }}>
                        {isTa ? metric.label.ta : metric.label.en}
                      </td>
                      <td className="py-3 px-4 text-right lm-tabular">
                        {metric.sessionsCount}
                      </td>
                      <td className="py-3 px-4 text-right lm-tabular font-semibold" style={{ color: 'var(--lm-success)' }}>
                        +{metric.averageReassessmentGain}%
                      </td>
                      <td className="py-3 px-4 text-right lm-tabular">
                        {metric.averageRetentionPercent}%
                      </td>
                      <td className="py-3 px-4" style={{ color: 'var(--lm-ink-secondary)' }}>
                        {isTa ? metric.bestForTopics.ta : metric.bestForTopics.en}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Assessment History */}
          <section aria-labelledby="history-heading" className="space-y-4">
            <h2 id="history-heading" className="text-xl font-semibold m-0" style={{ color: 'var(--lm-ink)' }}>
              {isTa ? 'மதிப்பீட்டு வரலாறு' : 'Assessment History'}
            </h2>
            <div className="lm-panel overflow-x-auto">
              <table className="w-full text-sm border-collapse min-w-[640px]">
                <caption className="sr-only">
                  Chronological history of learner assessments and scores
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
                      {isTa ? 'நிலை' : 'Difficulty'}
                    </th>
                    <th scope="col" className="text-right py-3 px-4 font-semibold">
                      {isTa ? 'மதிப்பெண்' : 'Score'}
                    </th>
                    <th scope="col" className="text-left py-3 px-4 font-semibold">
                      {isTa ? 'முன்னர் பயன்படுத்திய முறை' : 'Prior Method'}
                    </th>
                    <th scope="col" className="text-right py-3 px-4 font-semibold">
                      {isTa ? 'தேதி' : 'Date'}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {summary.assessmentHistory.map((item) => (
                    <tr
                      key={item.id}
                      style={{ borderBottom: '1px solid var(--lm-border)' }}
                    >
                      <td className="py-3 px-4 font-medium" style={{ color: 'var(--lm-ink)' }}>
                        {isTa ? item.topicTitle.ta : item.topicTitle.en}
                      </td>
                      <td className="py-3 px-4 capitalize" style={{ color: 'var(--lm-ink-secondary)' }}>
                        {item.difficulty}
                      </td>
                      <td
                        className="py-3 px-4 text-right lm-tabular font-semibold"
                        style={{
                          color:
                            item.scorePercent >= 80
                              ? 'var(--lm-success)'
                              : item.scorePercent >= 60
                                ? 'var(--lm-ink)'
                                : 'var(--lm-warning)',
                        }}
                      >
                        {item.correctCount}/{item.totalQuestions} ({item.scorePercent}%)
                      </td>
                      <td className="py-3 px-4" style={{ color: 'var(--lm-ink-secondary)' }}>
                        {isTa
                          ? TEACHING_METHOD_LABELS[item.methodBeforeQuiz].ta
                          : TEACHING_METHOD_LABELS[item.methodBeforeQuiz].en}
                      </td>
                      <td className="py-3 px-4 text-right lm-mono text-xs" style={{ color: 'var(--lm-ink-muted)' }}>
                        {item.takenAt}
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

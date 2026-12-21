import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Volume2,
  XCircle,
} from 'lucide-react';
import { useAccessibility } from '../context/AccessibilityContext';
import { DEMO_LESSONS, TEACHING_METHOD_LABELS } from '../data/demoData';
import { useSpeechPlayback } from '../hooks/useSpeechPlayback';
import { fetchDiagnoses, submitReassessment } from '../services/learnMateApi';
import type {
  MisconceptionDiagnosis,
  ReassessmentOutcome,
  ScreenId,
  TeachingMethod,
  TopicId,
} from '../types/learnmate';
import {
  DemoNoticeBar,
  EmptyState,
  ErrorBanner,
  LoadingSkeleton,
} from '../components/ui/StateFeedback';

interface AdaptiveWorkspaceScreenProps {
  selectedTopic?: TopicId;
  onNavigate: (screen: ScreenId, topicId?: TopicId) => void;
}

export const AdaptiveWorkspaceScreen: React.FC<AdaptiveWorkspaceScreenProps> = ({
  selectedTopic,
  onNavigate,
}) => {
  const { language, preferences, previewState, setPreviewState, announce } = useAccessibility();
  const isTa = language === 'ta';
  const speech = useSpeechPlayback();

  const [diagnoses, setDiagnoses] = useState<MisconceptionDiagnosis[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterMode, setFilterMode] = useState<'all' | 'open' | 'resolved'>('all');
  const [selectedDiagnosisId, setSelectedDiagnosisId] = useState<string | null>(null);
  const [activeMethod, setActiveMethod] = useState<TeachingMethod>('analogy');
  const [reassessChoice, setReassessChoice] = useState<string>('');
  const [reassessSubmitting, setReassessSubmitting] = useState(false);
  const [reassessOutcome, setReassessOutcome] = useState<ReassessmentOutcome | null>(null);

  const loadDiagnoses = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetchDiagnoses();
      setDiagnoses(response.data);
      const preferred =
        (selectedTopic
          ? response.data.find((d) => d.topicId === selectedTopic && !d.resolved) ??
            response.data.find((d) => d.topicId === selectedTopic)
          : undefined) ??
        response.data.find((d) => !d.resolved) ??
        response.data[0];

      if (preferred) {
        setSelectedDiagnosisId(preferred.id);
        setActiveMethod(preferred.recommendedMethod);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load adaptive diagnoses.');
    } finally {
      setLoading(false);
    }
  }, [selectedTopic]);

  useEffect(() => {
    void loadDiagnoses();
  }, [loadDiagnoses]);

  const filteredList = diagnoses.filter((d) => {
    if (filterMode === 'open') return !d.resolved;
    if (filterMode === 'resolved') return d.resolved;
    return true;
  });

  const activeDiagnosis =
    diagnoses.find((d) => d.id === selectedDiagnosisId) ?? filteredList[0] ?? null;

  const activeExplanation =
    activeDiagnosis?.explanations.find((e) => e.method === activeMethod) ??
    activeDiagnosis?.explanations[0] ??
    null;

  const handleSelectDiagnosis = (diag: MisconceptionDiagnosis) => {
    speech.stop();
    setSelectedDiagnosisId(diag.id);
    setActiveMethod(diag.recommendedMethod);
    setReassessChoice('');
    setReassessOutcome(null);
    announce(
      isTa
        ? `${diag.conceptTitle.ta} தேர்ந்தெடுக்கப்பட்டது.`
        : `Selected misconception: ${diag.conceptTitle.en}`
    );
  };

  const handleReassessSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDiagnosis || !reassessChoice) return;
    setReassessSubmitting(true);
    try {
      const response = await submitReassessment(activeDiagnosis.id, reassessChoice);
      setReassessOutcome(response.data);
      if (response.data.updatedResolved) {
        setDiagnoses((prev) =>
          prev.map((d) =>
            d.id === activeDiagnosis.id ? { ...d, resolved: true } : d
          )
        );
      }
      announce(
        response.data.isCorrect
          ? isTa
            ? 'மறுமதிப்பீடு சரி! இந்தக் கருத்து தீர்க்கப்பட்டதாக குறிக்கப்பட்டது.'
            : 'Reassessment correct. This concept is now marked as resolved.'
          : isTa
            ? 'மீண்டும் முயற்சிக்கவும். வேறொரு விளக்க முறையைப் படித்துப் பாருங்கள்.'
            : 'Not quite right yet. Try reviewing an alternative explanation method.'
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to record reassessment.');
    } finally {
      setReassessSubmitting(false);
    }
  };

  const handleReadExplanation = () => {
    if (!activeExplanation || !activeDiagnosis) return;
    const text = `${isTa ? activeExplanation.title.ta : activeExplanation.title.en}. ${
      isTa ? activeExplanation.body.ta : activeExplanation.body.en
    } ${isTa ? activeExplanation.workedExample.ta : activeExplanation.workedExample.en}`;
    speech.speak(text, `${activeDiagnosis.id}-${activeExplanation.method}`, {
      language,
      rate: preferences.speechRate,
    });
  };

  const effectiveLoading = previewState === 'loading' || loading;
  const effectiveError =
    previewState === 'error'
      ? isTa
        ? 'தகவமைப்புக் கண்டறிதல் தரவை ஏற்ற முடியவில்லை (மாதிரி பிழைக் காட்சி).'
        : 'Preview error: Unable to load misconception diagnoses from the FastAPI endpoint.'
      : error;

  return (
    <div className="space-y-8">
      <header className="space-y-1.5">
        <h1 className="text-3xl font-bold tracking-tight m-0" style={{ color: 'var(--lm-ink)' }}>
          {isTa ? 'தகவமைப்புக் கற்றல் பணித்தளம்' : 'Adaptive Learning Workspace'}
        </h1>
        <p className="text-base m-0 max-w-2xl" style={{ color: 'var(--lm-ink-secondary)' }}>
          {isTa
            ? 'கண்டறியப்பட்ட சிரமங்களைப் புரிந்துகொண்டு, மாற்று விளக்க முறைகளைத் தேர்ந்தெடுத்து, மறுமதிப்பீட்டின் மூலம் தெளிவை உறுதி செய்யவும்.'
            : 'Identify conceptual difficulties, switch between alternative explanation methods, and confirm understanding through focused reassessment.'}
        </p>
      </header>

      <DemoNoticeBar
        language={language}
        detailEn="Misconception diagnoses shown below are pre-authored demonstration records illustrating how the adaptive workflow operates. Automated AI diagnosis will run on Python FastAPI in a later phase."
        detailTa="கீழே உள்ள தவறான புரிதல் கண்டறிதல்கள் மாதிரி பதிவுகளாகும். தானியங்கி AI பகுப்பாய்வு அடுத்த கட்டத்தில் Python FastAPI இல் இணைக்கப்படும்."
      />

      {effectiveLoading && <LoadingSkeleton label="Loading adaptive learning workspace" rows={4} />}

      {!effectiveLoading && effectiveError && (
        <ErrorBanner
          title={isTa ? 'தகவமைப்புத் தரவு ஏற்றப்படவில்லை' : 'Could not load adaptive workspace'}
          message={effectiveError}
          onRetry={() => {
            if (previewState === 'error') setPreviewState('normal');
            void loadDiagnoses();
          }}
        />
      )}

      {!effectiveLoading && !effectiveError && (previewState === 'empty' || diagnoses.length === 0) && (
        <EmptyState
          title={isTa ? 'திறந்த தவறான புரிதல்கள் இல்லை' : 'No difficulties flagged yet'}
          description={
            isTa
              ? 'மதிப்பீட்டுப் பணித்தளத்தில் ஒரு வினாடி வினாவை முடித்த பிறகு சிரமங்கள் இங்கே தோன்றும்.'
              : 'Complete a quiz in the Assessment Workspace to identify areas where alternative explanations could help.'
          }
          actionLabel={isTa ? 'மதிப்பீட்டைத் திற' : 'Go to Assessment Workspace'}
          onAction={() => onNavigate('assess')}
        />
      )}

      {!effectiveLoading && !effectiveError && previewState !== 'empty' && diagnoses.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Diagnosis Queue */}
          <section aria-labelledby="diag-list-heading" className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 id="diag-list-heading" className="text-base font-semibold m-0" style={{ color: 'var(--lm-ink)' }}>
                {isTa ? 'கண்டறியப்பட்ட கருத்துகள்' : 'Diagnosed Difficulties'}
              </h2>
              <div
                role="group"
                aria-label={isTa ? 'நிலை வடிகட்டி' : 'Filter diagnoses by status'}
                className="inline-flex rounded-md overflow-hidden"
                style={{ border: 'var(--lm-border-width) solid var(--lm-border-strong)' }}
              >
                {(['all', 'open', 'resolved'] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    aria-pressed={filterMode === status}
                    onClick={() => setFilterMode(status)}
                    className="px-2.5 py-1 text-xs font-semibold min-h-[34px]"
                    style={{
                      backgroundColor:
                        filterMode === status ? 'var(--lm-accent)' : 'var(--lm-surface)',
                      color:
                        filterMode === status ? 'var(--lm-accent-ink)' : 'var(--lm-ink)',
                    }}
                  >
                    {status === 'all'
                      ? isTa
                        ? 'அனைத்து'
                        : 'All'
                      : status === 'open'
                        ? isTa
                          ? 'திறந்த'
                          : 'Open'
                        : isTa
                          ? 'தீர்ந்த'
                          : 'Resolved'}
                  </button>
                ))}
              </div>
            </div>

            {filteredList.length === 0 ? (
              <p className="text-sm m-0 lm-panel p-4" style={{ color: 'var(--lm-ink-secondary)' }}>
                {isTa
                  ? 'இந்த வடிகட்டியில் பதிவுகள் இல்லை.'
                  : 'No diagnoses match this status filter.'}
              </p>
            ) : (
              <ul className="list-none p-0 m-0 space-y-2.5">
                {filteredList.map((diag) => {
                  const isActive = activeDiagnosis?.id === diag.id;
                  return (
                    <li key={diag.id}>
                      <button
                        type="button"
                        aria-current={isActive ? 'true' : undefined}
                        onClick={() => handleSelectDiagnosis(diag)}
                        className="w-full text-left p-4 rounded-lg space-y-1.5 transition-colors"
                        style={{
                          backgroundColor: isActive
                            ? 'var(--lm-accent-soft)'
                            : 'var(--lm-surface)',
                          border: `var(--lm-border-width) solid ${
                            isActive ? 'var(--lm-accent)' : 'var(--lm-border)'
                          }`,
                          color: 'var(--lm-ink)',
                        }}
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span style={{ color: 'var(--lm-ink-muted)' }}>
                            {isTa
                              ? DEMO_LESSONS[diag.topicId].title.ta
                              : DEMO_LESSONS[diag.topicId].title.en}
                          </span>
                          <span
                            className="inline-flex items-center gap-1 font-semibold"
                            style={{
                              color: diag.resolved
                                ? 'var(--lm-success)'
                                : 'var(--lm-warning)',
                            }}
                          >
                            {diag.resolved ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>{isTa ? 'தீர்க்கப்பட்டது' : 'Resolved'}</span>
                              </>
                            ) : (
                              <>
                                <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>
                                  {diag.severity === 'priority'
                                    ? isTa
                                      ? 'முக்கியம்'
                                      : 'Priority'
                                    : isTa
                                      ? 'மறுஆய்வு'
                                      : 'Review'}
                                </span>
                              </>
                            )}
                          </span>
                        </div>
                        <p className="text-sm font-semibold m-0 leading-snug">
                          {isTa ? diag.conceptTitle.ta : diag.conceptTitle.en}
                        </p>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* Active Diagnosis Adaptation Panel */}
          {activeDiagnosis && (
            <div className="lg:col-span-2 space-y-6">
              {/* Diagnosis summary */}
              <section aria-labelledby="active-diag-heading" className="lm-panel p-6 space-y-4">
                <div className="space-y-1">
                  <p className="text-xs font-medium m-0" style={{ color: 'var(--lm-ink-muted)' }}>
                    {isTa
                      ? DEMO_LESSONS[activeDiagnosis.topicId].title.ta
                      : DEMO_LESSONS[activeDiagnosis.topicId].title.en}{' '}
                    · {activeDiagnosis.sourceHint} · {activeDiagnosis.lastUpdated}
                  </p>
                  <h2 id="active-diag-heading" className="text-xl font-bold m-0" style={{ color: 'var(--lm-ink)' }}>
                    {isTa ? activeDiagnosis.conceptTitle.ta : activeDiagnosis.conceptTitle.en}
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                  <div className="lm-panel-subtle p-4 space-y-1">
                    <p className="text-xs font-semibold m-0" style={{ color: 'var(--lm-ink-muted)' }}>
                      {isTa ? 'கவனிக்கப்பட்ட பிழை' : 'Observed Mistake'}
                    </p>
                    <p className="text-sm m-0" style={{ color: 'var(--lm-ink)' }}>
                      {isTa ? activeDiagnosis.observedMistake.ta : activeDiagnosis.observedMistake.en}
                    </p>
                  </div>
                  <div className="lm-panel-subtle p-4 space-y-1">
                    <p className="text-xs font-semibold m-0" style={{ color: 'var(--lm-ink-muted)' }}>
                      {isTa ? 'ஏன் இது நிகழ்கிறது' : 'Why This Happens'}
                    </p>
                    <p className="text-sm m-0" style={{ color: 'var(--lm-ink)' }}>
                      {isTa ? activeDiagnosis.whyItHappens.ta : activeDiagnosis.whyItHappens.en}
                    </p>
                  </div>
                </div>
              </section>

              {/* Alternative explanation switcher */}
              <section aria-labelledby="alt-exp-heading" className="lm-panel p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h3 id="alt-exp-heading" className="text-lg font-semibold m-0" style={{ color: 'var(--lm-ink)' }}>
                    {isTa ? 'மாற்று விளக்க முறைகள்' : 'Alternative Explanation Methods'}
                  </h3>
                  <button
                    type="button"
                    onClick={handleReadExplanation}
                    className="lm-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs min-h-[38px] self-start"
                  >
                    <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isTa ? 'விளக்கத்தைக் கேள்' : 'Listen to explanation'}</span>
                  </button>
                </div>

                <div
                  role="tablist"
                  aria-label={isTa ? 'கற்பித்தல் முறை தேர்வு' : 'Teaching method options'}
                  className="flex flex-wrap gap-2"
                >
                  {activeDiagnosis.explanations.map((exp) => {
                    const selected = activeExplanation?.method === exp.method;
                    return (
                      <button
                        key={exp.method}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setActiveMethod(exp.method)}
                        className="px-3.5 py-2 rounded-md text-xs sm:text-sm font-semibold min-h-[40px] whitespace-nowrap"
                        style={{
                          backgroundColor: selected ? 'var(--lm-accent)' : 'var(--lm-surface-subtle)',
                          color: selected ? 'var(--lm-accent-ink)' : 'var(--lm-ink)',
                          border: `var(--lm-border-width) solid ${
                            selected ? 'var(--lm-accent)' : 'var(--lm-border)'
                          }`,
                        }}
                      >
                        {isTa
                          ? TEACHING_METHOD_LABELS[exp.method].ta
                          : TEACHING_METHOD_LABELS[exp.method].en}
                      </button>
                    );
                  })}
                </div>

                {activeExplanation && (
                  <div className="space-y-3 pt-2">
                    <h4 className="text-base font-semibold m-0" style={{ color: 'var(--lm-ink)' }}>
                      {isTa ? activeExplanation.title.ta : activeExplanation.title.en}
                    </h4>
                    <p className="text-base m-0 max-w-[68ch]" style={{ color: 'var(--lm-ink)' }}>
                      {isTa ? activeExplanation.body.ta : activeExplanation.body.en}
                    </p>
                    <div className="lm-panel-subtle p-4 space-y-1">
                      <p className="text-xs font-semibold m-0" style={{ color: 'var(--lm-ink-muted)' }}>
                        {isTa ? 'எடுத்துக்காட்டு' : 'Worked Example'}
                      </p>
                      <p className="text-sm font-medium lm-tabular m-0" style={{ color: 'var(--lm-ink)' }}>
                        {isTa ? activeExplanation.workedExample.ta : activeExplanation.workedExample.en}
                      </p>
                    </div>
                    <p className="text-xs m-0" style={{ color: 'var(--lm-ink-muted)' }}>
                      {isTa ? 'எப்போது உதவும்: ' : 'When this helps: '}
                      {isTa ? activeExplanation.whenHelpful.ta : activeExplanation.whenHelpful.en}
                    </p>
                  </div>
                )}
              </section>

              {/* Reassessment check */}
              <section aria-labelledby="reassess-heading" className="lm-panel p-6 space-y-4">
                <h3 id="reassess-heading" className="text-lg font-semibold m-0" style={{ color: 'var(--lm-ink)' }}>
                  {isTa ? 'புரிதலை மறுமதிப்பீடு செய்யவும்' : 'Reassess Understanding'}
                </h3>

                <form onSubmit={handleReassessSubmit} className="space-y-4">
                  <fieldset className="m-0 p-0 border-0 space-y-2.5">
                    <legend className="text-sm font-semibold mb-2" style={{ color: 'var(--lm-ink)' }}>
                      {isTa
                        ? activeDiagnosis.reassessmentQuestion.prompt.ta
                        : activeDiagnosis.reassessmentQuestion.prompt.en}
                    </legend>
                    {activeDiagnosis.reassessmentQuestion.options.map((opt, idx) => {
                      const optId = `reassess-${activeDiagnosis.id}-${opt.id}`;
                      const checked = reassessChoice === opt.id;
                      return (
                        <label
                          key={opt.id}
                          htmlFor={optId}
                          className="flex items-center gap-3 px-4 py-3 rounded-md cursor-pointer min-h-[44px]"
                          style={{
                            backgroundColor: checked
                              ? 'var(--lm-accent-soft)'
                              : 'var(--lm-surface-subtle)',
                            border: `var(--lm-border-width) solid ${
                              checked ? 'var(--lm-accent)' : 'var(--lm-border)'
                            }`,
                            color: 'var(--lm-ink)',
                          }}
                        >
                          <input
                            id={optId}
                            type="radio"
                            name={`reassess-${activeDiagnosis.id}`}
                            value={opt.id}
                            checked={checked}
                            onChange={() => setReassessChoice(opt.id)}
                            className="w-4 h-4 accent-[var(--lm-accent)]"
                          />
                          <span className="lm-mono text-xs font-semibold" style={{ color: 'var(--lm-ink-muted)' }}>
                            {String.fromCharCode(65 + idx)}.
                          </span>
                          <span className="text-sm font-medium">
                            {isTa ? opt.label.ta : opt.label.en}
                          </span>
                        </label>
                      );
                    })}
                  </fieldset>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="submit"
                      disabled={!reassessChoice || reassessSubmitting}
                      className="lm-btn-primary px-5 py-2.5 text-sm min-h-[42px]"
                    >
                      {reassessSubmitting
                        ? isTa
                          ? 'சரிபார்க்கப்படுகிறது...'
                          : 'Checking answer...'
                        : isTa
                          ? 'மறுமதிப்பீட்டைச் சமர்ப்பி'
                          : 'Check Reassessment'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('progress')}
                      className="lm-btn-secondary inline-flex items-center gap-1.5 px-4 py-2.5 text-sm min-h-[42px]"
                    >
                      <span>{isTa ? 'முன்னேற்றப் பலகை' : 'Track Progress'}</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </form>

                {reassessOutcome && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="p-4 rounded-md text-sm flex items-start gap-2.5"
                    style={{
                      backgroundColor: reassessOutcome.isCorrect
                        ? 'var(--lm-success-bg)'
                        : 'var(--lm-warning-bg)',
                      border: `var(--lm-border-width) solid ${
                        reassessOutcome.isCorrect
                          ? 'var(--lm-success-border)'
                          : 'var(--lm-warning-border)'
                      }`,
                      color: reassessOutcome.isCorrect
                        ? 'var(--lm-success)'
                        : 'var(--lm-warning)',
                    }}
                  >
                    {reassessOutcome.isCorrect ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    ) : (
                      <XCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    )}
                    <p className="m-0">
                      {isTa ? reassessOutcome.feedback.ta : reassessOutcome.feedback.en}
                    </p>
                  </div>
                )}
              </section>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

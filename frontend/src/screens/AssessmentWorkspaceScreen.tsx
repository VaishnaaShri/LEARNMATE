import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  Volume2,
  XCircle,
} from 'lucide-react';
import { useAccessibility } from '../context/AccessibilityContext';
import { DEMO_LESSONS, TOPIC_ORDER } from '../data/demoData';
import { useSpeechPlayback } from '../hooks/useSpeechPlayback';
import {
  fetchAssessmentQuestions,
  submitAssessment,
} from '../services/learnMateApi';
import type {
  AssessmentResult,
  DifficultyLevel,
  Question,
  ScreenId,
  TopicId,
} from '../types/learnmate';
import {
  DemoNoticeBar,
  EmptyState,
  ErrorBanner,
  LoadingSkeleton,
} from '../components/ui/StateFeedback';

interface AssessmentWorkspaceScreenProps {
  selectedTopic: TopicId;
  onSelectTopic: (topicId: TopicId) => void;
  onNavigate: (screen: ScreenId, topicId?: TopicId) => void;
}

const DIFFICULTY_LABELS: Record<DifficultyLevel | 'all', { en: string; ta: string }> = {
  all: { en: 'All Levels', ta: 'அனைத்து நிலைகள்' },
  basic: { en: 'Basic', ta: 'அடிப்படை' },
  intermediate: { en: 'Intermediate', ta: 'இடைநிலை' },
  advanced: { en: 'Advanced', ta: 'மேம்பட்டது' },
};

export const AssessmentWorkspaceScreen: React.FC<AssessmentWorkspaceScreenProps> = ({
  selectedTopic,
  onSelectTopic,
  onNavigate,
}) => {
  const { language, preferences, previewState, setPreviewState, announce } = useAccessibility();
  const isTa = language === 'ta';
  const speech = useSpeechPlayback();

  const [difficulty, setDifficulty] = useState<DifficultyLevel | 'all'>('all');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<AssessmentResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const loadQuestions = useCallback(
    async (topicId: TopicId, level: DifficultyLevel | 'all') => {
      setLoading(true);
      setError(null);
      setResult(null);
      setAnswers({});
      setValidationError(null);
      try {
        const response = await fetchAssessmentQuestions(topicId, level);
        setQuestions(response.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to load assessment questions.');
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    speech.stop();
    void loadQuestions(selectedTopic, difficulty);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTopic, difficulty, loadQuestions]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    const unansweredCount = questions.filter((q) => !answers[q.id]).length;
    if (unansweredCount > 0) {
      setValidationError(
        isTa
          ? `சமர்ப்பிப்பதற்கு முன் மீதமுள்ள ${unansweredCount} கேள்விகளுக்கு பதிலளிக்கவும்.`
          : `Please answer the remaining ${unansweredCount} question${unansweredCount === 1 ? '' : 's'} before submitting.`
      );
      return;
    }

    setSubmitting(true);
    try {
      const payload = questions.map((q) => ({
        questionId: q.id,
        selectedOptionId: answers[q.id],
      }));
      const response = await submitAssessment(selectedTopic, difficulty, payload);
      setResult(response.data);
      announce(
        isTa
          ? `மதிப்பீடு முடிந்தது. மதிப்பெண் ${response.data.scorePercent} சதவீதம்.`
          : `Assessment submitted. You scored ${response.data.correctCount} out of ${response.data.totalQuestions}, ${response.data.scorePercent} percent.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit assessment.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReadQuestion = (question: Question, index: number) => {
    const opts = question.options
      .map((o, i) => `${String.fromCharCode(65 + i)}: ${isTa ? o.label.ta : o.label.en}`)
      .join('. ');
    const text = `${isTa ? 'கேள்வி' : 'Question'} ${index + 1}. ${
      isTa ? question.prompt.ta : question.prompt.en
    } ${isTa ? 'விருப்பங்கள்' : 'Options'}: ${opts}`;
    speech.speak(text, question.id, { language, rate: preferences.speechRate });
  };

  const effectiveLoading = previewState === 'loading' || loading;
  const effectiveError =
    previewState === 'error'
      ? isTa
        ? 'மதிப்பீட்டுக் கேள்விகளை ஏற்ற முடியவில்லை (மாதிரி பிழைக் காட்சி).'
        : 'Preview error: Unable to load assessment questions from the FastAPI endpoint.'
      : error;

  return (
    <div className="space-y-8">
      <header className="space-y-4">
        <div className="space-y-1.5">
          <h1 className="text-3xl font-bold tracking-tight m-0" style={{ color: 'var(--lm-ink)' }}>
            {isTa ? 'மதிப்பீட்டுப் பணித்தளம்' : 'Assessment Workspace'}
          </h1>
          <p className="text-base m-0 max-w-2xl" style={{ color: 'var(--lm-ink-secondary)' }}>
            {isTa
              ? 'அடிப்படை, இடைநிலை மற்றும் மேம்பட்ட கேள்விகள் மூலம் உங்கள் புரிதலைச் சரிபார்த்து உடனடி விளக்கத்தைப் பெறுங்கள்.'
              : 'Practice basic, intermediate, and advanced questions with full keyboard radio navigation, optional read-aloud, and instant misconception feedback.'}
          </p>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label={isTa ? 'தலைப்பு தேர்வு' : 'Select topic'}
            className="flex flex-wrap gap-2"
          >
            {TOPIC_ORDER.map((topicId) => {
              const isSelected = topicId === selectedTopic;
              return (
                <button
                  key={topicId}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => onSelectTopic(topicId)}
                  className="px-4 py-2 rounded-md text-sm font-semibold min-h-[40px] whitespace-nowrap"
                  style={{
                    backgroundColor: isSelected ? 'var(--lm-accent)' : 'var(--lm-surface)',
                    color: isSelected ? 'var(--lm-accent-ink)' : 'var(--lm-ink)',
                    border: `var(--lm-border-width) solid ${
                      isSelected ? 'var(--lm-accent)' : 'var(--lm-border-strong)'
                    }`,
                  }}
                >
                  {isTa ? DEMO_LESSONS[topicId].title.ta : DEMO_LESSONS[topicId].title.en}
                </button>
              );
            })}
          </div>

          <div
            role="group"
            aria-label={isTa ? 'கடின நிலை வடிகட்டி' : 'Difficulty level'}
            className="inline-flex rounded-md overflow-hidden self-start"
            style={{ border: 'var(--lm-border-width) solid var(--lm-border-strong)' }}
          >
            {(['all', 'basic', 'intermediate', 'advanced'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                aria-pressed={difficulty === lvl}
                onClick={() => setDifficulty(lvl)}
                className="px-3 py-2 text-xs font-semibold min-h-[40px] whitespace-nowrap"
                style={{
                  backgroundColor:
                    difficulty === lvl ? 'var(--lm-accent)' : 'var(--lm-surface)',
                  color:
                    difficulty === lvl ? 'var(--lm-accent-ink)' : 'var(--lm-ink)',
                }}
              >
                {isTa ? DIFFICULTY_LABELS[lvl].ta : DIFFICULTY_LABELS[lvl].en}
              </button>
            ))}
          </div>
        </div>
      </header>

      <DemoNoticeBar language={language} />

      {effectiveLoading && <LoadingSkeleton label="Loading assessment questions" rows={3} />}

      {!effectiveLoading && effectiveError && (
        <ErrorBanner
          title={isTa ? 'மதிப்பீடு ஏற்றப்படவில்லை' : 'Could not load assessment'}
          message={effectiveError}
          onRetry={() => {
            if (previewState === 'error') setPreviewState('normal');
            void loadQuestions(selectedTopic, difficulty);
          }}
        />
      )}

      {!effectiveLoading && !effectiveError && (previewState === 'empty' || questions.length === 0) && (
        <EmptyState
          title={isTa ? 'கேள்விகள் கிடைக்கவில்லை' : 'No questions available'}
          description={
            isTa
              ? 'இந்தக் கடின நிலையில் தற்போது கேள்விகள் இல்லை. அனைத்து நிலைகளையும் தேர்ந்தெடுக்கவும்.'
              : 'There are no questions matching this filter right now. Switch back to all difficulty levels.'
          }
          actionLabel={isTa ? 'அனைத்து நிலைகளையும் காட்டு' : 'Show all levels'}
          onAction={() => {
            setPreviewState('normal');
            setDifficulty('all');
          }}
        />
      )}

      {!effectiveLoading && !effectiveError && previewState !== 'empty' && questions.length > 0 && (
        <div className="space-y-6">
          {/* Graded result summary banner */}
          {result && (
            <section
              role="status"
              aria-live="polite"
              className="lm-panel p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
              style={{
                backgroundColor:
                  result.scorePercent >= 70 ? 'var(--lm-success-bg)' : 'var(--lm-warning-bg)',
                borderColor:
                  result.scorePercent >= 70
                    ? 'var(--lm-success-border)'
                    : 'var(--lm-warning-border)',
                color:
                  result.scorePercent >= 70 ? 'var(--lm-success)' : 'var(--lm-warning)',
              }}
            >
              <div className="space-y-1">
                <h2 className="text-xl font-bold m-0 lm-tabular">
                  {isTa
                    ? `மதிப்பெண்: ${result.correctCount}/${result.totalQuestions} (${result.scorePercent}%)`
                    : `Score: ${result.correctCount}/${result.totalQuestions} (${result.scorePercent}%)`}
                </h2>
                <p className="text-sm m-0">
                  {result.scorePercent === 100
                    ? isTa
                      ? 'மிகச் சிறப்பு! அனைத்துக் கேள்விகளுக்கும் சரியான பதில் அளித்துள்ளீர்கள்.'
                      : 'Strong mastery on this set. Review your updated metrics in the Progress Dashboard.'
                    : isTa
                      ? 'சில கருத்துக்களுக்கு மாற்று விளக்கம் உதவும். தகவமைப்புப் பணித்தளத்தைத் திறக்கவும்.'
                      : 'Review the explanations below or open the Adaptive Workspace for alternative teaching methods.'}
                </p>
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                {result.scorePercent < 100 && (
                  <button
                    type="button"
                    onClick={() => onNavigate('adapt', selectedTopic)}
                    className="lm-btn-primary inline-flex items-center gap-2 px-4 py-2 text-sm min-h-[42px] whitespace-nowrap"
                  >
                    <span>{isTa ? 'மாற்று விளக்கம் பெறு' : 'Open Adaptive Workspace'}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => void loadQuestions(selectedTopic, difficulty)}
                  className="lm-btn-secondary inline-flex items-center gap-2 px-4 py-2 text-sm min-h-[42px] whitespace-nowrap"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>{isTa ? 'மீண்டும் முயற்சி' : 'Try Again'}</span>
                </button>
              </div>
            </section>
          )}

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            {questions.map((q, index) => {
              const feedback = result?.feedback.find((f) => f.questionId === q.id);
              return (
                <fieldset
                  key={q.id}
                  className="lm-panel p-5 sm:p-6 space-y-4 m-0"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <legend className="text-base font-semibold p-0 m-0" style={{ color: 'var(--lm-ink)' }}>
                      <span className="block text-xs font-medium mb-1" style={{ color: 'var(--lm-ink-muted)' }}>
                        {isTa ? `கேள்வி ${index + 1}` : `Question ${index + 1}`} ·{' '}
                        {isTa ? DIFFICULTY_LABELS[q.difficulty].ta : DIFFICULTY_LABELS[q.difficulty].en} ·{' '}
                        {q.sourceRefLabel}
                      </span>
                      {isTa ? q.prompt.ta : q.prompt.en}
                    </legend>

                    <button
                      type="button"
                      onClick={() => handleReadQuestion(q, index)}
                      className="lm-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs min-h-[38px] whitespace-nowrap shrink-0 self-start"
                    >
                      <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{isTa ? 'கேள்வியை வாசி' : 'Read aloud'}</span>
                    </button>
                  </div>

                  <div className="space-y-2">
                    {q.options.map((opt, optIdx) => {
                      const inputId = `${q.id}-${opt.id}`;
                      const checked = answers[q.id] === opt.id;
                      const isCorrectOption = Boolean(feedback && feedback.correctOptionId === opt.id);
                      const isWrongSelected = Boolean(feedback && checked && !feedback.isCorrect);

                      return (
                        <label
                          key={opt.id}
                          htmlFor={inputId}
                          className="flex items-center gap-3 px-4 py-3 rounded-md cursor-pointer min-h-[46px]"
                          style={{
                            backgroundColor: isCorrectOption
                              ? 'var(--lm-success-bg)'
                              : isWrongSelected
                                ? 'var(--lm-danger-bg)'
                                : checked
                                  ? 'var(--lm-accent-soft)'
                                  : 'var(--lm-surface-subtle)',
                            border: `var(--lm-border-width) solid ${
                              isCorrectOption
                                ? 'var(--lm-success-border)'
                                : isWrongSelected
                                  ? 'var(--lm-danger-border)'
                                  : checked
                                    ? 'var(--lm-accent)'
                                    : 'var(--lm-border)'
                            }`,
                            color: 'var(--lm-ink)',
                          }}
                        >
                          <input
                            id={inputId}
                            type="radio"
                            name={q.id}
                            value={opt.id}
                            checked={checked}
                            disabled={Boolean(result)}
                            onChange={() =>
                              setAnswers((prev) => ({ ...prev, [q.id]: opt.id }))
                            }
                            className="w-4 h-4 accent-[var(--lm-accent)] shrink-0"
                          />
                          <span className="lm-mono text-xs font-semibold shrink-0" style={{ color: 'var(--lm-ink-muted)' }}>
                            {String.fromCharCode(65 + optIdx)}.
                          </span>
                          <span className="text-sm font-medium flex-1">
                            {isTa ? opt.label.ta : opt.label.en}
                          </span>
                          {isCorrectOption && (
                            <span
                              className="inline-flex items-center gap-1 text-xs font-semibold"
                              style={{ color: 'var(--lm-success)' }}
                            >
                              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                              <span>{isTa ? 'சரி' : 'Correct'}</span>
                            </span>
                          )}
                          {isWrongSelected && (
                            <span
                              className="inline-flex items-center gap-1 text-xs font-semibold"
                              style={{ color: 'var(--lm-danger)' }}
                            >
                              <XCircle className="w-4 h-4" aria-hidden="true" />
                              <span>{isTa ? 'உங்கள் பதில்' : 'Your choice'}</span>
                            </span>
                          )}
                        </label>
                      );
                    })}
                  </div>

                  {feedback && (
                    <div
                      className="pt-2 text-sm space-y-1"
                      style={{ color: 'var(--lm-ink-secondary)' }}
                    >
                      <p className="m-0">
                        <strong className="font-semibold" style={{ color: 'var(--lm-ink)' }}>
                          {isTa ? 'விளக்கம்: ' : 'Explanation: '}
                        </strong>
                        {isTa ? feedback.explanation.ta : feedback.explanation.en}
                      </p>
                    </div>
                  )}
                </fieldset>
              );
            })}

            {validationError && (
              <div
                role="alert"
                className="p-3.5 rounded-md text-sm font-medium"
                style={{
                  backgroundColor: 'var(--lm-danger-bg)',
                  border: 'var(--lm-border-width) solid var(--lm-danger-border)',
                  color: 'var(--lm-danger)',
                }}
              >
                {validationError}
              </div>
            )}

            {!result && (
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="lm-btn-primary px-6 py-2.5 text-sm min-h-[44px]"
                >
                  {submitting
                    ? isTa
                      ? 'சமர்ப்பிக்கப்படுகிறது...'
                      : 'Grading assessment...'
                    : isTa
                      ? 'பதில்களைச் சமர்ப்பி'
                      : 'Submit Assessment'}
                </button>
                <span className="text-xs lm-tabular" style={{ color: 'var(--lm-ink-muted)' }}>
                  {Object.keys(answers).length}/{questions.length}{' '}
                  {isTa ? 'கேள்விகளுக்கு பதிலளிக்கப்பட்டது' : 'answered'}
                </span>
              </div>
            )}
          </form>
        </div>
      )}
    </div>
  );
};

import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Square,
  Volume2,
} from 'lucide-react';
import { useAccessibility } from '../context/AccessibilityContext';
import { DEMO_LESSONS, TOPIC_ORDER } from '../data/demoData';
import { useSpeechPlayback } from '../hooks/useSpeechPlayback';
import { fetchLesson } from '../services/learnMateApi';
import type { Lesson, ScreenId, TopicId } from '../types/learnmate';
import { CircuitDiagram } from '../components/circuits/CircuitDiagram';
import {
  DemoNoticeBar,
  EmptyState,
  ErrorBanner,
  LoadingSkeleton,
} from '../components/ui/StateFeedback';

interface LearningWorkspaceScreenProps {
  selectedTopic: TopicId;
  onSelectTopic: (topicId: TopicId) => void;
  onNavigate: (screen: ScreenId, topicId?: TopicId) => void;
}

export const LearningWorkspaceScreen: React.FC<LearningWorkspaceScreenProps> = ({
  selectedTopic,
  onSelectTopic,
  onNavigate,
}) => {
  const { language, setLanguage, preferences, updatePreferences, previewState, setPreviewState, announce } =
    useAccessibility();
  const isTa = language === 'ta';
  const speech = useSpeechPlayback();

  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeSectionIndex, setActiveSectionIndex] = useState(0);

  const loadLesson = useCallback(async (topicId: TopicId) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetchLesson(topicId);
      setLesson(response.data);
      setActiveSectionIndex(0);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load lesson.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    speech.stop();
    void loadLesson(selectedTopic);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTopic, loadLesson]);

  const buildSectionSpeechText = (sectionIdx: number): string => {
    if (!lesson) return '';
    const sec = lesson.sections[sectionIdx];
    if (!sec) return '';
    const heading = isTa ? sec.heading.ta : sec.heading.en;
    const body = isTa ? sec.simplifiedNote.ta : sec.simplifiedNote.en;
    const formula = sec.formulaReading
      ? isTa
        ? sec.formulaReading.ta
        : sec.formulaReading.en
      : '';
    const takeaway = isTa ? sec.takeaway.ta : sec.takeaway.en;
    return `${heading}. ${body} ${formula} ${takeaway}`;
  };

  const handlePlaySection = (index: number) => {
    if (!lesson) return;
    setActiveSectionIndex(index);
    const section = lesson.sections[index];
    speech.speak(buildSectionSpeechText(index), section.id, {
      language,
      rate: preferences.speechRate,
    });
    announce(
      isTa
        ? `பிரிவு ${index + 1} வாசிக்கப்படுகிறது`
        : `Reading section ${index + 1}: ${section.heading.en}`
    );
  };

  const handlePlayOrPause = () => {
    if (!lesson) return;
    if (speech.status === 'playing' || speech.status === 'paused') {
      speech.togglePause();
    } else {
      handlePlaySection(activeSectionIndex);
    }
  };

  const handleStep = (delta: -1 | 1) => {
    if (!lesson) return;
    const nextIndex = Math.max(
      0,
      Math.min(lesson.sections.length - 1, activeSectionIndex + delta)
    );
    setActiveSectionIndex(nextIndex);
    if (speech.status === 'playing') {
      handlePlaySection(nextIndex);
    } else {
      announce(
        isTa
          ? `பிரிவு ${nextIndex + 1} தேர்ந்தெடுக்கப்பட்டது.`
          : `Moved to section ${nextIndex + 1}.`
      );
    }
  };

  const effectiveLoading = previewState === 'loading' || loading;
  const effectiveError =
    previewState === 'error'
      ? isTa
        ? 'பாட உள்ளடக்கத்தை ஏற்ற முடியவில்லை (மாதிரி பிழைக் காட்சி).'
        : 'Preview error: Unable to load lesson content from the FastAPI endpoint.'
      : error;

  return (
    <div className="space-y-8">
      <header className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <h1 className="text-3xl font-bold tracking-tight m-0" style={{ color: 'var(--lm-ink)' }}>
              {isTa ? 'கற்றல் பணித்தளம்' : 'Learning Workspace'}
            </h1>
            <p className="text-base m-0 max-w-2xl" style={{ color: 'var(--lm-ink-secondary)' }}>
              {isTa
                ? 'எளிமைப்படுத்தப்பட்ட குறிப்புகள், மூலக் குறிப்புகள், தமிழ்/ஆங்கில மாற்றம் மற்றும் ஒலி வாசிப்பு கட்டுப்பாடுகள்.'
                : 'Simplified structured notes, textbook source citations, Tamil/English switching, screen-reader spatial circuit walkthroughs, and audio playback.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('assess', selectedTopic)}
            className="lm-btn-primary inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm min-h-[44px] whitespace-nowrap self-start md:self-auto"
          >
            <span>{isTa ? 'மதிப்பீட்டிற்குச் செல்' : 'Take Assessment'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Topic switcher tabs */}
        <div
          role="tablist"
          aria-label={isTa ? 'பொறியியல் தலைப்புகள்' : 'Engineering topics'}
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
                className="px-4 py-2.5 rounded-md text-sm font-semibold min-h-[42px] whitespace-nowrap transition-colors"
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
      </header>

      <DemoNoticeBar language={language} />

      {effectiveLoading && <LoadingSkeleton label="Loading lesson workspace" rows={4} />}

      {!effectiveLoading && effectiveError && (
        <ErrorBanner
          title={isTa ? 'பாடம் ஏற்றப்படவில்லை' : 'Could not load lesson'}
          message={effectiveError}
          onRetry={() => {
            if (previewState === 'error') setPreviewState('normal');
            void loadLesson(selectedTopic);
          }}
        />
      )}

      {!effectiveLoading && !effectiveError && (previewState === 'empty' || !lesson) && (
        <EmptyState
          title={isTa ? 'எந்தப் பாடமும் தேர்ந்தெடுக்கப்படவில்லை' : 'No lesson content available'}
          description={
            isTa
              ? 'பாடப் பொருள் நூலகத்தில் கோப்புகளைப் பதிவேற்றவும் அல்லது மாதிரித் தலைப்பைத் தேர்ந்தெடுக்கவும்.'
              : 'Select one of the demonstration topics above or upload new material to generate structured notes once the backend is connected.'
          }
          actionLabel={isTa ? 'மாதிரிப் பாடத்திற்குத் திரும்பு' : 'Return to normal view'}
          onAction={() => setPreviewState('normal')}
        />
      )}

      {!effectiveLoading && !effectiveError && previewState !== 'empty' && lesson && (
        <>
          {/* Audio Playback Control Deck */}
          <section
            aria-label={isTa ? 'ஒலி வாசிப்பு கட்டுப்பாடுகள்' : 'Audio playback controls'}
            className="lm-panel p-5 space-y-4"
          >
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div className="flex items-start gap-3">
                <Volume2
                  className="w-5 h-5 shrink-0 mt-0.5"
                  style={{ color: 'var(--lm-accent)' }}
                  aria-hidden="true"
                />
                <div className="space-y-0.5">
                  <h2 className="text-base font-semibold m-0" style={{ color: 'var(--lm-ink)' }}>
                    {isTa ? 'ஒலி வாசிப்பு கட்டுப்பாடுகள்' : 'Audio Playback Controls'}
                  </h2>
                  <p className="text-xs m-0" style={{ color: 'var(--lm-ink-muted)' }}>
                    {isTa
                      ? 'உலாவி பேச்சு தொகுப்பு (FastAPI வழியிலான நரம்பியல் குரல் அடுத்த கட்டத்தில் சேர்க்கப்படும்).'
                      : 'Browser speech preview. Server-side neural narration audio is planned for FastAPI integration.'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleStep(-1)}
                  disabled={activeSectionIndex === 0}
                  aria-label={isTa ? 'முந்தைய பிரிவு' : 'Previous section'}
                  className="lm-btn-secondary p-2.5 min-w-[42px] min-h-[42px] flex items-center justify-center"
                >
                  <SkipBack className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handlePlayOrPause}
                  className="lm-btn-primary inline-flex items-center gap-2 px-4 py-2 text-sm min-h-[42px] whitespace-nowrap"
                >
                  {speech.status === 'playing' ? (
                    <>
                      <Pause className="w-4 h-4" aria-hidden="true" />
                      <span>{isTa ? 'இடைநிறுத்து' : 'Pause'}</span>
                    </>
                  ) : speech.status === 'paused' ? (
                    <>
                      <Play className="w-4 h-4" aria-hidden="true" />
                      <span>{isTa ? 'தொடர்' : 'Resume'}</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" aria-hidden="true" />
                      <span>{isTa ? 'வாசித்துக் காட்டு' : 'Play Section'}</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={speech.stop}
                  disabled={speech.status === 'idle' || speech.status === 'unsupported'}
                  aria-label={isTa ? 'நிறுத்து' : 'Stop playback'}
                  className="lm-btn-secondary p-2.5 min-w-[42px] min-h-[42px] flex items-center justify-center"
                >
                  <Square className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => handleStep(1)}
                  disabled={activeSectionIndex === lesson.sections.length - 1}
                  aria-label={isTa ? 'அடுத்த பிரிவு' : 'Next section'}
                  className="lm-btn-secondary p-2.5 min-w-[42px] min-h-[42px] flex items-center justify-center"
                >
                  <SkipForward className="w-4 h-4" aria-hidden="true" />
                </button>

                <label htmlFor="speech-rate-select" className="sr-only">
                  {isTa ? 'வாசிப்பு வேகம்' : 'Audio playback speed'}
                </label>
                <select
                  id="speech-rate-select"
                  value={preferences.speechRate}
                  onChange={(e) => {
                    void updatePreferences({ speechRate: Number(e.target.value) });
                  }}
                  className="lm-input px-3 py-2 text-sm min-h-[42px] lm-tabular"
                >
                  <option value={0.75}>0.75x</option>
                  <option value={1}>1.0x</option>
                  <option value={1.25}>1.25x</option>
                  <option value={1.5}>1.5x</option>
                </select>

                <button
                  type="button"
                  onClick={() => setLanguage(isTa ? 'en' : 'ta')}
                  className="lm-btn-secondary px-3.5 py-2 text-sm min-h-[42px] whitespace-nowrap"
                >
                  {isTa ? 'Switch to English' : 'தமிழுக்கு மாற்று'}
                </button>
              </div>
            </div>

            {speech.statusNote && (
              <p
                role="status"
                aria-live="polite"
                className="text-xs m-0"
                style={{ color: 'var(--lm-ink-secondary)' }}
              >
                {speech.statusNote} ·{' '}
                {isTa
                  ? `பிரிவு ${activeSectionIndex + 1} / ${lesson.sections.length}`
                  : `Section ${activeSectionIndex + 1} of ${lesson.sections.length}`}
              </p>
            )}
          </section>

          {/* Main 2-column readable lesson grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            {/* Primary Simplified Notes */}
            <article className="lg:col-span-2 space-y-6">
              <div className="lm-panel p-6 space-y-3">
                <div className="space-y-1">
                  <p className="text-xs font-medium m-0" style={{ color: 'var(--lm-ink-muted)' }}>
                    {isTa ? 'பாடச் சுருக்கம்' : 'Topic Overview'} ·{' '}
                    <span className="lm-tabular">{lesson.estimatedMinutes} min</span>
                  </p>
                  <h2 className="text-2xl font-bold m-0" style={{ color: 'var(--lm-ink)' }}>
                    {isTa ? lesson.title.ta : lesson.title.en}
                  </h2>
                  <p className="text-sm m-0" style={{ color: 'var(--lm-ink-secondary)' }}>
                    {isTa ? lesson.subtitle.ta : lesson.subtitle.en}
                  </p>
                </div>
                <p className="text-base m-0 max-w-[70ch]" style={{ color: 'var(--lm-ink)' }}>
                  {isTa ? lesson.summary.ta : lesson.summary.en}
                </p>
                <div className="pt-2">
                  <p className="text-xs font-medium m-0 mb-1" style={{ color: 'var(--lm-ink-muted)' }}>
                    {isTa ? 'அடிப்படை சமன்பாடு' : 'Core Equation'}
                  </p>
                  <p
                    className="lm-mono text-lg font-semibold m-0 px-4 py-2.5 rounded-md inline-block"
                    style={{
                      backgroundColor: 'var(--lm-surface-subtle)',
                      border: 'var(--lm-border-width) solid var(--lm-border)',
                      color: 'var(--lm-ink)',
                    }}
                  >
                    {lesson.coreEquation}
                  </p>
                </div>
              </div>

              {/* Simplified note sections */}
              <div className="space-y-4">
                {lesson.sections.map((section, idx) => {
                  const isCurrent = idx === activeSectionIndex;
                  const isPlayingThis = speech.activeId === section.id && speech.status === 'playing';
                  return (
                    <section
                      key={section.id}
                      aria-labelledby={`sec-title-${section.id}`}
                      className="lm-panel p-6 space-y-3"
                      style={{
                        borderColor: isCurrent ? 'var(--lm-accent)' : 'var(--lm-border)',
                      }}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <h3
                          id={`sec-title-${section.id}`}
                          className="text-lg font-semibold m-0"
                          style={{ color: 'var(--lm-ink)' }}
                        >
                          {isTa ? section.heading.ta : section.heading.en}
                        </h3>
                        <button
                          type="button"
                          onClick={() => handlePlaySection(idx)}
                          className="lm-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs min-h-[38px] whitespace-nowrap self-start shrink-0"
                        >
                          <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>
                            {isPlayingThis
                              ? isTa
                                ? 'வாசிக்கிறது'
                                : 'Reading...'
                              : isTa
                                ? 'கேட்கவும்'
                                : 'Listen'}
                          </span>
                        </button>
                      </div>

                      <p className="text-base m-0 max-w-[70ch]" style={{ color: 'var(--lm-ink)' }}>
                        {isTa ? section.simplifiedNote.ta : section.simplifiedNote.en}
                      </p>

                      {section.keyFormula && (
                        <div
                          className="lm-panel-subtle px-4 py-3 space-y-1"
                        >
                          <p className="lm-mono text-sm font-semibold m-0" style={{ color: 'var(--lm-ink)' }}>
                            {section.keyFormula}
                          </p>
                          {section.formulaReading && (
                            <p className="text-xs m-0" style={{ color: 'var(--lm-ink-secondary)' }}>
                              {isTa ? 'வாசிப்பு வடிவம்: ' : 'Spoken form: '}
                              {isTa ? section.formulaReading.ta : section.formulaReading.en}
                            </p>
                          )}
                        </div>
                      )}

                      <p className="text-sm m-0" style={{ color: 'var(--lm-ink-secondary)' }}>
                        <strong className="font-semibold" style={{ color: 'var(--lm-ink)' }}>
                          {isTa ? 'முக்கியக் கருத்து: ' : 'Key takeaway: '}
                        </strong>
                        {isTa ? section.takeaway.ta : section.takeaway.en}
                      </p>
                    </section>
                  );
                })}
              </div>

              {/* Interactive Accessible Circuit Diagram + Calculator */}
              <section aria-labelledby="circuit-heading" className="lm-panel p-6 space-y-4">
                <div className="space-y-1">
                  <h3 id="circuit-heading" className="text-lg font-semibold m-0" style={{ color: 'var(--lm-ink)' }}>
                    {isTa ? 'உயர்-மாறுபாடு சுற்று வரைபடம் & கணக்கீடு' : 'High-Contrast Circuit Diagram & Explorer'}
                  </h3>
                  <p className="text-sm m-0" style={{ color: 'var(--lm-ink-secondary)' }}>
                    {isTa
                      ? 'சுற்று இணைப்புகளின் நேரடி கணக்கீடு (இயற்பியல் சூத்திரம் மட்டுமே; AI அல்ல).'
                      : 'Interactive schematic paired with deterministic physics equations and live screen-reader output.'}
                  </p>
                </div>
                <CircuitDiagram topicId={selectedTopic} language={language} />
              </section>
            </article>

            {/* Right Rail: Source References & Spatial Walkthrough */}
            <aside className="space-y-6">
              <section aria-labelledby="sources-heading" className="lm-panel p-5 space-y-4">
                <h2 id="sources-heading" className="text-base font-semibold m-0 flex items-center gap-2" style={{ color: 'var(--lm-ink)' }}>
                  <BookOpen className="w-4 h-4 shrink-0" style={{ color: 'var(--lm-accent)' }} aria-hidden="true" />
                  <span>{isTa ? 'மூலக் குறிப்புகள்' : 'Source References'}</span>
                </h2>
                <ul className="list-none p-0 m-0 space-y-4">
                  {lesson.sourceReferences.map((ref) => (
                    <li
                      key={ref.id}
                      className="space-y-1 pb-3 last:pb-0"
                      style={{ borderBottom: '1px solid var(--lm-border)' }}
                    >
                      <p className="text-sm font-semibold m-0" style={{ color: 'var(--lm-ink)' }}>
                        {ref.documentTitle}
                      </p>
                      <p className="text-xs lm-mono m-0" style={{ color: 'var(--lm-ink-muted)' }}>
                        {ref.location}
                      </p>
                      <p className="text-xs m-0" style={{ color: 'var(--lm-ink-secondary)' }}>
                        {isTa ? ref.excerpt.ta : ref.excerpt.en}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>

              <section aria-labelledby="spatial-heading" className="lm-panel p-5 space-y-4">
                <div className="space-y-1">
                  <h2 id="spatial-heading" className="text-base font-semibold m-0" style={{ color: 'var(--lm-ink)' }}>
                    {isTa ? 'இடம் சார்ந்த சுற்று விளக்கம்' : 'Spatial Walkthrough'}
                  </h2>
                  <p className="text-xs m-0" style={{ color: 'var(--lm-ink-muted)' }}>
                    {isTa
                      ? 'பார்வை சவால் உள்ள மாணவர்கள் சுற்று அமைப்பைத் தெளிவாக அறிய உதவும் வரிசைமுறை விளக்கம்.'
                      : 'Ordered text-only map of every node and wire path for screen-reader users.'}
                  </p>
                </div>
                <ol className="list-none p-0 m-0 space-y-3">
                  {lesson.spatialWalkthrough.map((node, index) => (
                    <li
                      key={node.id}
                      className="space-y-1 pb-3 last:pb-0"
                      style={{ borderBottom: '1px solid var(--lm-border)' }}
                    >
                      <p className="text-sm font-semibold m-0" style={{ color: 'var(--lm-ink)' }}>
                        {index + 1}. {node.label}
                      </p>
                      <p className="text-xs m-0" style={{ color: 'var(--lm-ink-muted)' }}>
                        {isTa ? node.position.ta : node.position.en}
                      </p>
                      <p className="text-xs m-0" style={{ color: 'var(--lm-ink-secondary)' }}>
                        {isTa ? node.role.ta : node.role.en}{' '}
                        {isTa ? node.connection.ta : node.connection.en}
                      </p>
                    </li>
                  ))}
                </ol>
              </section>
            </aside>
          </div>
        </>
      )}
    </div>
  );
};

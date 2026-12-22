import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { askDocument, type PdfQuestionResult } from '../../services/learnMateApi';
import type { StudyDocument } from '../../types/learnmate';
import { AccessibleDialog } from './AccessibleDialog';

interface PdfQuestionsProps {
  document: StudyDocument;
  isTa: boolean;
  onClose: () => void;
}

export function PdfQuestions({ document, isTa, onClose }: PdfQuestionsProps) {
  const [question, setQuestion] = useState('');
  const [searching, setSearching] = useState(false);
  const [result, setResult] = useState<PdfQuestionResult | null>(null);
  const [error, setError] = useState('');
  const activeRequest = useRef<AbortController | null>(null);

  useEffect(() => () => activeRequest.current?.abort(), []);

  async function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = question.trim();
    if (query.length < 3 || searching) return;

    const controller = new AbortController();
    activeRequest.current = controller;
    setSearching(true);
    setResult(null);
    setError('');
    try {
      setResult(await askDocument(document.id, query, controller.signal));
    } catch (err) {
      if (!controller.signal.aborted) {
        setError(err instanceof Error ? err.message : 'Unable to search this PDF.');
      }
    } finally {
      if (!controller.signal.aborted) {
        activeRequest.current = null;
        setSearching(false);
      }
    }
  }

  return (
    <AccessibleDialog
      open
      title={isTa ? 'இந்த PDF பற்றிக் கேளுங்கள்' : 'Ask this PDF'}
      description={document.title}
      onClose={onClose}
    >
      <form onSubmit={handleSearch} className="space-y-3" aria-busy={searching}>
        <label htmlFor="pdf-question" className="block text-sm font-medium">
          {isTa ? 'உங்கள் கேள்வி' : 'Your question'}
        </label>
        <textarea
          id="pdf-question"
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          className="lm-input w-full px-3 py-2"
          rows={2}
          maxLength={300}
          required
        />
        <button
          type="submit"
          className="lm-btn-primary px-4 py-2 min-h-[44px] disabled:opacity-60"
          disabled={searching || question.trim().length < 3}
        >
          {isTa ? 'பத்திகளைக் கண்டுபிடி' : 'Find passages'}
        </button>
        {searching && <p role="status" className="m-0 text-sm">{isTa ? 'PDF தேடப்படுகிறது…' : 'Searching PDF…'}</p>}
      </form>

      {error && <p role="alert" className="mt-4 text-sm" style={{ color: 'var(--lm-danger)' }}>{error}</p>}

      {result?.ocr_notice && (
        <p role="status" className="mt-4 text-sm">
          {result.ocr_notice === 'not_configured'
            ? isTa ? 'ஸ்கேன் பக்கங்களைத் தேட OCR மொழித் தரவை நிறுவவும்.' : 'Scanned pages need OCR language data installed on the backend.'
            : isTa ? 'சில ஸ்கேன் பக்கங்களைத் தேட முடியவில்லை.' : 'Some scanned pages could not be searched. Try a smaller PDF if a page is missing.'}
        </p>
      )}
      {result?.status === 'no_text' && (
        <p role="status" className="mt-4 text-sm">
          {isTa ? 'இந்த PDF இல் படிக்கக்கூடிய உரை கிடைக்கவில்லை.' : 'No readable text was found in this PDF.'}
        </p>
      )}
      {result?.status === 'no_match' && (
        <p role="status" className="mt-4 text-sm">
          {isTa ? 'பொருந்தும் உரை இல்லை. வேறு சொற்களை முயற்சிக்கவும்.' : 'No matching passages. Try a shorter question using terms from the PDF.'}
        </p>
      )}
      {result?.status === 'found' && (
        <section aria-labelledby="pdf-passage-heading" className="mt-5 space-y-3">
          <h3 id="pdf-passage-heading" className="text-sm font-semibold m-0">
            {isTa ? 'பொருந்தும் பக்கங்கள்' : 'Matching passages'}
          </h3>
          <ol className="list-none p-0 space-y-3 m-0 max-h-[35vh] overflow-y-auto">
            {result.passages.map((passage) => (
              <li key={passage.page} className="lm-panel-subtle p-3">
                <p className="m-0 font-semibold text-sm">
                  {isTa ? 'பக்கம்' : 'Page'} {passage.page}
                  {passage.source === 'ocr' && (isTa ? ' · ஸ்கேன் உரை' : ' · OCR text')}
                </p>
                <blockquote className="m-0 mt-1 text-sm" style={{ color: 'var(--lm-ink-secondary)' }}>
                  {passage.text}
                </blockquote>
              </li>
            ))}
          </ol>
        </section>
      )}
    </AccessibleDialog>
  );
}

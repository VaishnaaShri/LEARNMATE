import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Clock,
  FileText,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { useAccessibility } from '../context/AccessibilityContext';
import { DEMO_LESSONS, TOPIC_ORDER } from '../data/demoData';
import {
  deleteDocument,
  fetchDocuments,
  uploadDocument,
} from '../services/learnMateApi';
import type {
  DocumentKind,
  ScreenId,
  StudyDocument,
  TopicId,
} from '../types/learnmate';
import { AccessibleDialog } from '../components/ui/AccessibleDialog';
import {
  DemoNoticeBar,
  EmptyState,
  ErrorBanner,
  LoadingSkeleton,
} from '../components/ui/StateFeedback';

interface MaterialLibraryScreenProps {
  onNavigate: (screen: ScreenId, topicId?: TopicId) => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const MaterialLibraryScreen: React.FC<MaterialLibraryScreenProps> = ({
  onNavigate,
}) => {
  const { language, previewState, setPreviewState, announce } = useAccessibility();
  const isTa = language === 'ta';

  const [documents, setDocuments] = useState<StudyDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [kindFilter, setKindFilter] = useState<'all' | DocumentKind>('all');
  const [topicFilter, setTopicFilter] = useState<'all' | TopicId>('all');

  // Upload form state
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [docTitle, setDocTitle] = useState('');
  const [docTopic, setDocTopic] = useState<TopicId>('ohms-law');
  const [docKind, setDocKind] = useState<DocumentKind>('pdf');
  const [altText, setAltText] = useState('');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  const [pendingDelete, setPendingDelete] = useState<StudyDocument | null>(null);

  const loadDocs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetchDocuments();
      setDocuments(response.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch study materials.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDocs();
  }, [loadDocs]);

  const handleFilePicked = (file: File | null) => {
    setUploadError(null);
    setUploadSuccess(null);
    if (!file) {
      setSelectedFile(null);
      return;
    }

    const isPdf = file.type === 'application/pdf';
    const isImage = ['image/png', 'image/jpeg', 'image/webp'].includes(file.type);
    if (!isPdf && !isImage) {
      setUploadError(
        isTa
          ? 'PDF ஆவணம் அல்லது PNG/JPEG/WebP புகைப்படத்தை மட்டும் தேர்ந்தெடுக்கவும்.'
          : 'Only PDF documents and PNG, JPEG, or WebP photographs are supported.'
      );
      return;
    }

    setSelectedFile(file);
    setDocKind(isPdf ? 'pdf' : 'photo');
    if (!docTitle.trim()) {
      setDocTitle(file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' '));
    }
    announce(
      isTa
        ? `${file.name} கோப்பு தேர்ந்தெடுக்கப்பட்டது.`
        : `Selected file ${file.name}. Ready to upload.`
    );
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadError(null);
    setUploadSuccess(null);

    if (!selectedFile) {
      setUploadError(
        isTa
          ? 'பதிவேற்றுவதற்கு முன் ஒரு PDF அல்லது புகைப்படத்தைத் தேர்ந்தெடுக்கவும்.'
          : 'Please choose a PDF document or photograph before uploading.'
      );
      return;
    }

    if (docKind === 'photo' && !altText.trim()) {
      setUploadError(
        isTa
          ? 'பார்வை சவால் உள்ள மாணவர்களுக்கு உதவும் வகையில் புகைப்படத்திற்கு குறுகிய மாற்று விளக்கம் (alt text) எழுதவும்.'
          : 'Please provide a brief photo description (alt text) so blind and low-vision learners can understand the diagram.'
      );
      return;
    }

    setUploading(true);
    try {
      const response = await uploadDocument({
        title: docTitle || selectedFile.name,
        topicId: docTopic,
        kind: docKind,
        file: selectedFile,
        altText: docKind === 'photo' ? altText : undefined,
      });
      setDocuments((prev) => [response.data, ...prev]);
      setSelectedFile(null);
      setDocTitle('');
      setAltText('');
      if (fileInputRef.current) fileInputRef.current.value = '';
      setUploadSuccess(
        isTa
          ? `"${response.data.title}" உள்ளூர் அமர்வில் சேர்க்கப்பட்டது. FastAPI இணைக்கப்பட்டவுடன் OCR இயங்கும்.`
          : `"${response.data.title}" was added to this session library. Server-side OCR will run once FastAPI and Supabase Storage are connected.`
      );
      announce(`Uploaded ${response.data.title} to the material library.`);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    const target = pendingDelete;
    setPendingDelete(null);
    try {
      await deleteDocument(target.id);
      setDocuments((prev) => prev.filter((d) => d.id !== target.id));
      announce(`Removed ${target.title} from material library.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete document.');
    }
  };

  const filteredDocs = documents.filter((doc) => {
    const matchesKind = kindFilter === 'all' || doc.kind === kindFilter;
    const matchesTopic = topicFilter === 'all' || doc.topicId === topicFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      q.length === 0 ||
      doc.title.toLowerCase().includes(q) ||
      doc.fileName.toLowerCase().includes(q) ||
      (doc.altText ?? '').toLowerCase().includes(q);
    return matchesKind && matchesTopic && matchesQuery;
  });

  const effectiveLoading = previewState === 'loading' || loading;
  const effectiveError =
    previewState === 'error'
      ? isTa
        ? 'பாடப் பொருள் பட்டியலை ஏற்ற முடியவில்லை (மாதிரி பிழைக் காட்சி).'
        : 'Preview error: Could not retrieve materials from the FastAPI documents endpoint.'
      : error;

  return (
    <div className="space-y-8">
      <header className="space-y-1.5">
        <h1 className="text-3xl font-bold tracking-tight m-0" style={{ color: 'var(--lm-ink)' }}>
          {isTa ? 'பாடப் பொருள் நூலகம்' : 'Material Library'}
        </h1>
        <p className="text-base m-0 max-w-2xl" style={{ color: 'var(--lm-ink-secondary)' }}>
          {isTa
            ? 'பாடப்புத்தக PDF கோப்புகள் மற்றும் வகுப்பறைப் பலகைப் புகைப்படங்களைப் பதிவேற்றி, மாற்று உரை (alt text) மற்றும் தலைப்புகளுடன் நிர்வகிக்கவும்.'
            : 'Upload textbook PDFs and lecture board photographs with structured alt-text descriptions, ready for future FastAPI OCR and Supabase Storage processing.'}
        </p>
      </header>

      <DemoNoticeBar
        language={language}
        detailEn="Uploaded files stay in this browser session only. Actual file storage (Supabase Storage) and OCR text extraction (Python FastAPI) are planned for the backend integration phase."
        detailTa="பதிவேற்றப்படும் கோப்புகள் இந்த உலாவி அமர்வில் மட்டுமே இருக்கும். உண்மையான சேமிப்பு மற்றும் OCR பிரித்தெடுத்தல் அடுத்த கட்டத்தில் FastAPI + Supabase உடன் இணைக்கப்படும்."
      />

      {/* Upload Form */}
      <section aria-labelledby="upload-heading" className="lm-panel p-5 sm:p-6 space-y-5">
        <div className="space-y-1">
          <h2 id="upload-heading" className="text-xl font-semibold m-0" style={{ color: 'var(--lm-ink)' }}>
            {isTa ? 'PDF அல்லது புகைப்படத்தைப் பதிவேற்றவும்' : 'Upload PDF or Photograph'}
          </h2>
          <p className="text-sm m-0" style={{ color: 'var(--lm-ink-secondary)' }}>
            {isTa
              ? 'ஆதரிக்கப்படும் கோப்புகள்: PDF, PNG, JPEG, WebP (அதிகபட்சம் 15 MB).'
              : 'Accepted formats: PDF, PNG, JPEG, WebP up to 15 MB.'}
          </p>
        </div>

        <form onSubmit={handleUploadSubmit} className="space-y-4" noValidate>
          {/* Dropzone / accessible file trigger */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              const file = e.dataTransfer.files?.[0] ?? null;
              handleFilePicked(file);
            }}
            className="rounded-lg p-6 text-center space-y-3"
            style={{
              backgroundColor: dragging ? 'var(--lm-accent-soft)' : 'var(--lm-surface-subtle)',
              border: `2px dashed ${dragging ? 'var(--lm-accent)' : 'var(--lm-border-strong)'}`,
            }}
          >
            <Upload
              className="w-6 h-6 mx-auto"
              style={{ color: 'var(--lm-accent)' }}
              aria-hidden="true"
            />
            <div className="space-y-1">
              <p className="text-sm font-semibold m-0" style={{ color: 'var(--lm-ink)' }}>
                {selectedFile
                  ? `${selectedFile.name} (${formatBytes(selectedFile.size)})`
                  : isTa
                    ? 'கோப்பை இங்கே இழுத்துப் போடவும் அல்லது தேர்ந்தெடுக்கவும்'
                    : 'Drag and drop a study file here, or choose from your device'}
              </p>
              <p className="text-xs m-0" style={{ color: 'var(--lm-ink-muted)' }}>
                {isTa
                  ? 'வகுப்பறைப் பலகைப் படங்கள் அல்லது பாட PDF கோப்புகள்'
                  : 'Lecture handouts, scanned worksheets, or whiteboard photos'}
              </p>
            </div>

            <input
              ref={fileInputRef}
              id="material-file-input"
              type="file"
              accept=".pdf,image/png,image/jpeg,image/webp"
              onChange={(e) => handleFilePicked(e.target.files?.[0] ?? null)}
              className="sr-only"
            />
            <div className="flex flex-wrap justify-center gap-2.5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="lm-btn-secondary px-4 py-2 text-sm min-h-[42px] whitespace-nowrap"
              >
                {selectedFile
                  ? isTa
                    ? 'கோப்பை மாற்றவும்'
                    : 'Change file'
                  : isTa
                    ? 'கோப்பைத் தேர்ந்தெடுக்கவும்'
                    : 'Browse files'}
              </button>
              {selectedFile && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFile(null);
                    if (fileInputRef.current) fileInputRef.current.value = '';
                  }}
                  className="lm-btn-secondary px-4 py-2 text-sm min-h-[42px] whitespace-nowrap"
                >
                  {isTa ? 'நீக்கவும்' : 'Remove selection'}
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2 space-y-1.5">
              <label htmlFor="doc-title" className="block text-sm font-medium" style={{ color: 'var(--lm-ink)' }}>
                {isTa ? 'ஆவணத்தின் தலைப்பு' : 'Document Title'}
              </label>
              <input
                id="doc-title"
                type="text"
                value={docTitle}
                onChange={(e) => setDocTitle(e.target.value)}
                placeholder={isTa ? 'எ.கா., தொடர் சுற்று பலகைக் குறிப்புகள்' : 'e.g., Series Circuits Whiteboard Notes'}
                className="lm-input w-full px-3.5 py-2.5 text-sm min-h-[44px]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="doc-topic" className="block text-sm font-medium" style={{ color: 'var(--lm-ink)' }}>
                {isTa ? 'பாடத் தலைப்பு' : 'Topic'}
              </label>
              <select
                id="doc-topic"
                value={docTopic}
                onChange={(e) => setDocTopic(e.target.value as TopicId)}
                className="lm-input w-full px-3.5 py-2.5 text-sm min-h-[44px]"
              >
                {TOPIC_ORDER.map((id) => (
                  <option key={id} value={id}>
                    {isTa ? DEMO_LESSONS[id].title.ta : DEMO_LESSONS[id].title.en}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {docKind === 'photo' && (
            <div className="space-y-1.5">
              <label htmlFor="doc-alt-text" className="block text-sm font-medium" style={{ color: 'var(--lm-ink)' }}>
                {isTa
                  ? 'புகைப்பட விளக்கம் (பார்வை சவால் உள்ள மாணவர்களுக்கு அவசியம்)'
                  : 'Photo Description / Alt Text (required for photographs)'}
              </label>
              <textarea
                id="doc-alt-text"
                rows={3}
                value={altText}
                onChange={(e) => setAltText(e.target.value)}
                placeholder={
                  isTa
                    ? 'படத்தில் உள்ள மின்கலம், மின்தடை மதிப்புகள் மற்றும் இணைப்புகளைச் சுருக்கமாக விவரிக்கவும்...'
                    : 'Briefly describe the circuit elements, labeled values, and connections visible in the photo...'
                }
                className="lm-input w-full px-3.5 py-2.5 text-sm"
              />
            </div>
          )}

          {uploadError && (
            <div
              role="alert"
              className="p-3 rounded-md text-sm font-medium"
              style={{
                backgroundColor: 'var(--lm-danger-bg)',
                border: 'var(--lm-border-width) solid var(--lm-danger-border)',
                color: 'var(--lm-danger)',
              }}
            >
              {uploadError}
            </div>
          )}

          {uploadSuccess && (
            <div
              role="status"
              className="p-3 rounded-md text-sm font-medium flex items-center gap-2"
              style={{
                backgroundColor: 'var(--lm-success-bg)',
                border: 'var(--lm-border-width) solid var(--lm-success-border)',
                color: 'var(--lm-success)',
              }}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{uploadSuccess}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={uploading}
              className="lm-btn-primary px-5 py-2.5 text-sm min-h-[44px] whitespace-nowrap"
            >
              {uploading
                ? isTa
                  ? 'சேர்க்கப்படுகிறது...'
                  : 'Adding to library...'
                : isTa
                  ? 'நூலகத்தில் சேர்க்கவும்'
                  : 'Add Material to Library'}
            </button>
          </div>
        </form>
      </section>

      {/* Filter & Search Toolbar */}
      <section aria-labelledby="library-list-heading" className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <h2 id="library-list-heading" className="text-xl font-semibold m-0" style={{ color: 'var(--lm-ink)' }}>
            {isTa ? 'சேமிக்கப்பட்ட பாடப் பொருட்கள்' : 'Uploaded Study Materials'}
          </h2>
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search
                className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                style={{ color: 'var(--lm-ink-muted)' }}
                aria-hidden="true"
              />
              <label htmlFor="material-search" className="sr-only">
                {isTa ? 'பாடப் பொருட்களைத் தேடு' : 'Search study materials'}
              </label>
              <input
                id="material-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isTa ? 'தேடு...' : 'Search materials...'}
                className="lm-input pl-9 pr-3 py-2 text-sm min-h-[40px] w-56"
              />
            </div>

            <label htmlFor="topic-filter" className="sr-only">
              {isTa ? 'தலைப்பு வடிகட்டி' : 'Filter by topic'}
            </label>
            <select
              id="topic-filter"
              value={topicFilter}
              onChange={(e) => setTopicFilter(e.target.value as 'all' | TopicId)}
              className="lm-input px-3 py-2 text-sm min-h-[40px]"
            >
              <option value="all">{isTa ? 'அனைத்துத் தலைப்புகள்' : 'All topics'}</option>
              {TOPIC_ORDER.map((id) => (
                <option key={id} value={id}>
                  {isTa ? DEMO_LESSONS[id].title.ta : DEMO_LESSONS[id].title.en}
                </option>
              ))}
            </select>

            <div
              role="group"
              aria-label={isTa ? 'கோப்பு வகை வடிகட்டி' : 'Filter by file type'}
              className="inline-flex rounded-md overflow-hidden"
              style={{ border: 'var(--lm-border-width) solid var(--lm-border-strong)' }}
            >
              {(['all', 'pdf', 'photo'] as const).map((kind) => (
                <button
                  key={kind}
                  type="button"
                  aria-pressed={kindFilter === kind}
                  onClick={() => setKindFilter(kind)}
                  className="px-3 py-2 text-xs font-semibold min-h-[40px] whitespace-nowrap"
                  style={{
                    backgroundColor:
                      kindFilter === kind ? 'var(--lm-accent)' : 'var(--lm-surface)',
                    color:
                      kindFilter === kind ? 'var(--lm-accent-ink)' : 'var(--lm-ink)',
                  }}
                >
                  {kind === 'all'
                    ? isTa
                      ? 'அனைத்தும்'
                      : 'All'
                    : kind === 'pdf'
                      ? 'PDF'
                      : isTa
                        ? 'புகைப்படம்'
                        : 'Photos'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {effectiveLoading && <LoadingSkeleton label="Loading study materials" rows={3} />}

        {!effectiveLoading && effectiveError && (
          <ErrorBanner
            title={isTa ? 'பாடப் பொருட்கள் ஏற்றப்படவில்லை' : 'Could not load materials'}
            message={effectiveError}
            onRetry={() => {
              if (previewState === 'error') setPreviewState('normal');
              void loadDocs();
            }}
          />
        )}

        {!effectiveLoading && !effectiveError && (previewState === 'empty' || filteredDocs.length === 0) && (
          <EmptyState
            title={
              documents.length === 0 || previewState === 'empty'
                ? isTa
                  ? 'நூலகம் காலியாக உள்ளது'
                  : 'Your material library is empty'
                : isTa
                  ? 'பொருந்தும் கோப்புகள் இல்லை'
                  : 'No materials match your filters'
            }
            description={
              documents.length === 0 || previewState === 'empty'
                ? isTa
                  ? 'தொடங்குவதற்கு மேலே உள்ள படிவத்தின் மூலம் PDF அல்லது புகைப்படத்தைப் பதிவேற்றவும்.'
                  : 'Upload a textbook PDF or whiteboard photograph above to build your accessible study library.'
                : isTa
                  ? 'தேடல் சொல் அல்லது கோப்பு வகை வடிகட்டியை மாற்றி மீண்டும் முயற்சிக்கவும்.'
                  : 'Try clearing your search query or switching topic and file type filters.'
            }
            actionLabel={
              searchQuery || kindFilter !== 'all' || topicFilter !== 'all'
                ? isTa
                  ? 'வடிகட்டிகளை நீக்கு'
                  : 'Clear filters'
                : isTa
                  ? 'கோப்பைப் பதிவேற்று'
                  : 'Select a file'
            }
            onAction={() => {
              if (previewState === 'empty') {
                setPreviewState('normal');
                return;
              }
              if (searchQuery || kindFilter !== 'all' || topicFilter !== 'all') {
                setSearchQuery('');
                setKindFilter('all');
                setTopicFilter('all');
              } else {
                fileInputRef.current?.click();
              }
            }}
          />
        )}

        {!effectiveLoading && !effectiveError && previewState !== 'empty' && filteredDocs.length > 0 && (
          <div className="lm-panel divide-y" style={{ borderColor: 'var(--lm-border)' }}>
            {filteredDocs.map((doc) => (
              <article
                key={doc.id}
                className="p-5 flex flex-col lg:flex-row lg:items-start gap-5"
                style={{ borderColor: 'var(--lm-border)' }}
              >
                {doc.previewUrl && (
                  <img
                    src={doc.previewUrl}
                    alt={doc.altText || doc.title}
                    referrerPolicy="no-referrer"
                    className="w-28 h-20 object-cover rounded-md shrink-0"
                    style={{ border: 'var(--lm-border-width) solid var(--lm-border)' }}
                  />
                )}
                <div className="flex-1 min-w-0 space-y-2">
                  <div className="space-y-1">
                    <h3 className="text-base font-semibold m-0 flex items-center gap-2" style={{ color: 'var(--lm-ink)' }}>
                      {doc.kind === 'pdf' ? (
                        <FileText className="w-4 h-4 shrink-0" style={{ color: 'var(--lm-accent)' }} aria-hidden="true" />
                      ) : (
                        <Camera className="w-4 h-4 shrink-0" style={{ color: 'var(--lm-accent)' }} aria-hidden="true" />
                      )}
                      <span>{doc.title}</span>
                    </h3>
                    <p className="text-xs m-0 flex flex-wrap items-center gap-x-2 gap-y-1" style={{ color: 'var(--lm-ink-muted)' }}>
                      <span>{isTa ? DEMO_LESSONS[doc.topicId].title.ta : DEMO_LESSONS[doc.topicId].title.en}</span>
                      <span aria-hidden="true">·</span>
                      <span>{doc.kind === 'pdf' ? 'PDF' : isTa ? 'புகைப்படம்' : 'Photograph'}</span>
                      <span aria-hidden="true">·</span>
                      <span className="lm-tabular">{formatBytes(doc.sizeBytes)}</span>
                      {doc.pageCount && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="lm-tabular">
                            {doc.pageCount} {doc.pageCount === 1 ? 'page' : 'pages'}
                          </span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span className="lm-mono">{doc.uploadedAt}</span>
                    </p>
                  </div>

                  <p className="text-sm m-0" style={{ color: 'var(--lm-ink-secondary)' }}>
                    {isTa ? doc.sourceSummary.ta : doc.sourceSummary.en}
                  </p>

                  {doc.altText && (
                    <p className="text-xs m-0" style={{ color: 'var(--lm-ink-muted)' }}>
                      <strong className="font-semibold" style={{ color: 'var(--lm-ink)' }}>
                        {isTa ? 'மாற்று உரை (Alt Text): ' : 'Alt text: '}
                      </strong>
                      {doc.altText}
                    </p>
                  )}

                  <p
                    className="text-xs font-medium m-0 inline-flex items-center gap-1.5"
                    style={{
                      color:
                        doc.status === 'pending-ocr'
                          ? 'var(--lm-warning)'
                          : 'var(--lm-ink-secondary)',
                    }}
                  >
                    {doc.status === 'pending-ocr' ? (
                      <>
                        <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>
                          {isTa
                            ? 'OCR செயலாக்கம் நிலுவையில் உள்ளது (FastAPI காத்திருக்கிறது)'
                            : 'Pending server-side OCR extraction (FastAPI integration pending)'}
                        </span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>
                          {isTa ? 'மாதிரி குறிப்பு ஆவணம்' : 'Demonstration reference material'}
                        </span>
                      </>
                    )}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onNavigate('learn', doc.topicId)}
                    className="lm-btn-secondary px-4 py-2 text-sm min-h-[42px] whitespace-nowrap"
                  >
                    {isTa ? 'பாடத்தைத் திற' : 'Open Topic'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingDelete(doc)}
                    aria-label={isTa ? `${doc.title} நீக்கவும்` : `Remove ${doc.title}`}
                    className="lm-btn-secondary p-2.5 min-w-[42px] min-h-[42px] flex items-center justify-center"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Delete confirmation dialog */}
      <AccessibleDialog
        open={Boolean(pendingDelete)}
        title={isTa ? 'ஆவணத்தை நீக்கவா?' : 'Remove study material?'}
        description={
          pendingDelete
            ? isTa
              ? `"${pendingDelete.title}" உங்கள் இந்த அமர்வு நூலகத்திலிருந்து நீக்கப்படும்.`
              : `"${pendingDelete.title}" will be removed from this session’s material library.`
            : undefined
        }
        onClose={() => setPendingDelete(null)}
      >
        <div className="flex flex-wrap justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => setPendingDelete(null)}
            className="lm-btn-secondary px-4 py-2 text-sm min-h-[42px]"
          >
            {isTa ? 'ரத்து செய்' : 'Cancel'}
          </button>
          <button
            type="button"
            onClick={handleConfirmDelete}
            className="lm-btn-primary px-4 py-2 text-sm min-h-[42px]"
          >
            {isTa ? 'நீக்கவும்' : 'Remove material'}
          </button>
        </div>
      </AccessibleDialog>
    </div>
  );
};

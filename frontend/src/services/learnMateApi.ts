import {
  DEFAULT_ACCESSIBILITY_PREFERENCES,
  DEMO_DIAGNOSES,
  DEMO_DOCUMENTS,
  DEMO_LESSONS,
  DEMO_PROGRESS_SUMMARY,
  DEMO_QUESTIONS,
} from '../data/demoData';
import type {
  AccessibilityPreferences,
  ApiResponse,
  AssessmentAttemptAnswer,
  AssessmentHistoryRecord,
  AssessmentResult,
  DifficultyLevel,
  DocumentUploadPayload,
  LearnerProgressSummary,
  Lesson,
  MisconceptionDiagnosis,
  Question,
  QuestionFeedback,
  ReassessmentOutcome,
  StudyDocument,
  TopicId,
} from '../types/learnmate';
import { apiRequest, LearnMateApiError } from './apiClient';
import { API_CONFIG } from './config';

const PREFS_STORAGE_KEY = 'learnmate.accessibility.preferences.v1';

// Session-scoped demonstration state so interactive uploads, deletions,
// quiz submissions, and reassessments work seamlessly before FastAPI is attached.
let demoDocuments: StudyDocument[] = [...DEMO_DOCUMENTS];
let demoDiagnoses: MisconceptionDiagnosis[] = DEMO_DIAGNOSES.map((d) => ({ ...d }));
let demoProgress: LearnerProgressSummary = structuredClone(DEMO_PROGRESS_SUMMARY);

function wrapDemo<T>(data: T): ApiResponse<T> {
  return {
    data,
    isDemoData: true,
    source: 'demo',
    fetchedAt: new Date().toISOString(),
  };
}

function wrapLive<T>(data: T): ApiResponse<T> {
  return {
    data,
    isDemoData: false,
    source: 'fastapi',
    fetchedAt: new Date().toISOString(),
  };
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

export async function fetchDashboardSummary(): Promise<ApiResponse<LearnerProgressSummary>> {
  if (!API_CONFIG.useDemoData) {
    const data = await apiRequest<LearnerProgressSummary>('/api/v1/dashboard');
    return wrapLive(data);
  }
  await delay(140);
  return wrapDemo(structuredClone(demoProgress));
}

export async function fetchDocuments(): Promise<ApiResponse<StudyDocument[]>> {
  if (API_CONFIG.usePrivateDocuments) {
    const data = await apiRequest<StudyDocument[]>('/api/v1/documents', { timeoutMs: 60000 });
    return wrapLive(data);
  }
  await delay(120);
  return wrapDemo([...demoDocuments]);
}

export async function uploadDocument(
  payload: DocumentUploadPayload
): Promise<ApiResponse<StudyDocument>> {
  const allowedTypes = ['application/pdf', 'image/png', 'image/jpeg', 'image/webp'];
  if (!allowedTypes.includes(payload.file.type)) {
    throw new LearnMateApiError({
      code: 'UNSUPPORTED_FILE_TYPE',
      message: 'Please select a PDF document or a PNG, JPEG, or WebP photograph.',
      retryable: false,
    });
  }

  const maxBytes = 15 * 1024 * 1024;
  if (payload.file.size > maxBytes) {
    throw new LearnMateApiError({
      code: 'FILE_TOO_LARGE',
      message: 'File size exceeds the 15 MB limit. Please upload a smaller file.',
      retryable: false,
    });
  }

  if (API_CONFIG.usePrivateDocuments) {
    const formData = new FormData();
    formData.append('file', payload.file);
    formData.append('title', payload.title);
    formData.append('topic_id', payload.topicId);
    formData.append('kind', payload.kind);
    if (payload.altText) {
      formData.append('alt_text', payload.altText);
    }
    const data = await apiRequest<StudyDocument>('/api/v1/documents', {
      method: 'POST',
      body: formData,
      isFormData: true,
      timeoutMs: 60000,
    });
    return wrapLive(data);
  }

  await delay(320);

  const previewUrl =
    payload.kind === 'photo' && typeof URL !== 'undefined'
      ? URL.createObjectURL(payload.file)
      : undefined;

  const newDoc: StudyDocument = {
    id: `doc-local-${Date.now()}`,
    title: payload.title.trim() || payload.file.name,
    fileName: payload.file.name,
    kind: payload.kind,
    mimeType: payload.file.type,
    sizeBytes: payload.file.size,
    topicId: payload.topicId,
    uploadedAt: new Date().toISOString().slice(0, 10),
    pageCount: payload.kind === 'pdf' ? undefined : 1,
    status: 'pending-ocr',
    altText: payload.altText?.trim() || undefined,
    previewUrl,
    sourceSummary: {
      en: 'Stored locally in this browser session. Server-side extraction and OCR will run once FastAPI and Supabase Storage are connected.',
      ta: 'இந்த உலாவி அமர்வில் தற்காலிகமாக சேமிக்கப்பட்டது. FastAPI மற்றும் Supabase Storage இணைக்கப்பட்டவுடன் OCR மற்றும் உள்ளடக்க பிரித்தெடுத்தல் நடைபெறும்.',
    },
    isDemoRecord: true,
  };

  demoDocuments = [newDoc, ...demoDocuments];
  demoProgress = {
    ...demoProgress,
    recentSessions: [
      {
        id: `sess-upload-${Date.now()}`,
        topicId: payload.topicId,
        topicTitle: DEMO_LESSONS[payload.topicId].title,
        activityType: 'upload',
        activityLabel: {
          en: `Uploaded ${newDoc.title}`,
          ta: `${newDoc.title} பதிவேற்றப்பட்டது`,
        },
        durationMinutes: 1,
        occurredAt: new Date().toISOString().slice(0, 10),
        outcome: {
          en: 'Awaiting OCR processing',
          ta: 'OCR செயலாக்கத்திற்காக காத்திருக்கிறது',
        },
        status: 'in-progress',
      },
      ...demoProgress.recentSessions.slice(0, 7),
    ],
  };

  return wrapDemo(newDoc);
}

export async function deleteDocument(documentId: string): Promise<ApiResponse<{ deleted: boolean }>> {
  if (API_CONFIG.usePrivateDocuments) {
    await apiRequest<void>(`/api/v1/documents/${encodeURIComponent(documentId)}`, {
      method: 'DELETE',
      timeoutMs: 60000,
    });
    return wrapLive({ deleted: true });
  }

  await delay(100);
  const existing = demoDocuments.find((doc) => doc.id === documentId);
  if (existing?.previewUrl?.startsWith('blob:')) {
    URL.revokeObjectURL(existing.previewUrl);
  }
  demoDocuments = demoDocuments.filter((doc) => doc.id !== documentId);
  return wrapDemo({ deleted: true });
}

export function downloadDocument(documentId: string): Promise<Blob> {
  return apiRequest<Blob>(`/api/v1/documents/${encodeURIComponent(documentId)}/download`, {
    responseType: 'blob',
    timeoutMs: 60000,
  });
}

export type PdfQuestionResult = {
  status: 'found' | 'no_text' | 'no_match';
  passages: { page: number; text: string; source: 'text' | 'ocr' }[];
  ocr_notice: 'not_configured' | 'partial' | null;
};

export function askDocument(
  documentId: string,
  question: string,
  signal: AbortSignal,
): Promise<PdfQuestionResult> {
  return apiRequest<PdfQuestionResult>(`/api/v1/documents/${encodeURIComponent(documentId)}/ask`, {
    method: 'POST',
    body: { question },
    signal,
    timeoutMs: 60000,
  });
}

export async function fetchLesson(topicId: TopicId): Promise<ApiResponse<Lesson>> {
  if (!API_CONFIG.useDemoData) {
    const data = await apiRequest<Lesson>(`/api/v1/lessons/${encodeURIComponent(topicId)}`);
    return wrapLive(data);
  }
  await delay(110);
  return wrapDemo(DEMO_LESSONS[topicId]);
}

export async function fetchAssessmentQuestions(
  topicId: TopicId,
  difficulty: DifficultyLevel | 'all'
): Promise<ApiResponse<Question[]>> {
  if (!API_CONFIG.useDemoData) {
    const query = new URLSearchParams({ topic_id: topicId, difficulty });
    const data = await apiRequest<Question[]>(`/api/v1/assessments?${query.toString()}`);
    return wrapLive(data);
  }

  await delay(110);
  const filtered = DEMO_QUESTIONS.filter(
    (q) => q.topicId === topicId && (difficulty === 'all' || q.difficulty === difficulty)
  );
  return wrapDemo(filtered);
}

export async function submitAssessment(
  topicId: TopicId,
  difficultyFilter: DifficultyLevel | 'all',
  answers: AssessmentAttemptAnswer[]
): Promise<ApiResponse<AssessmentResult>> {
  if (!API_CONFIG.useDemoData) {
    const data = await apiRequest<AssessmentResult>('/api/v1/assessments/submit', {
      method: 'POST',
      body: { topic_id: topicId, difficulty: difficultyFilter, answers },
    });
    return wrapLive(data);
  }

  await delay(200);

  const feedback: QuestionFeedback[] = [];
  const detectedMisconceptionTags = new Set<string>();

  for (const answer of answers) {
    const question = DEMO_QUESTIONS.find((q) => q.id === answer.questionId);
    if (!question) continue;
    const isCorrect = question.correctOptionId === answer.selectedOptionId;
    if (!isCorrect && question.misconceptionTag) {
      detectedMisconceptionTags.add(question.misconceptionTag);
    }
    feedback.push({
      questionId: question.id,
      selectedOptionId: answer.selectedOptionId,
      correctOptionId: question.correctOptionId,
      isCorrect,
      explanation: question.explanation,
      misconceptionTag: question.misconceptionTag,
    });
  }

  const totalQuestions = feedback.length;
  const correctCount = feedback.filter((item) => item.isCorrect).length;
  const scorePercent =
    totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  const detectedMisconceptionIds = demoDiagnoses
    .filter(
      (diag) =>
        diag.topicId === topicId &&
        feedback.some((item) => !item.isCorrect && item.misconceptionTag && diag.id.includes(item.misconceptionTag))
    )
    .map((diag) => diag.id);

  const today = new Date().toISOString().slice(0, 10);

  const newRecord: AssessmentHistoryRecord = {
    id: `attempt-${Date.now()}`,
    topicId,
    topicTitle: DEMO_LESSONS[topicId].title,
    difficulty: difficultyFilter,
    correctCount,
    totalQuestions,
    scorePercent,
    takenAt: today,
    methodBeforeQuiz:
      demoProgress.topicProgress.find((t) => t.topicId === topicId)?.preferredMethod ??
      'step-by-step',
  };

  demoProgress = {
    ...demoProgress,
    completedAssessmentsCount: demoProgress.completedAssessmentsCount + 1,
    assessmentHistory: [newRecord, ...demoProgress.assessmentHistory],
    topicProgress: demoProgress.topicProgress.map((tp) =>
      tp.topicId === topicId
        ? {
            ...tp,
            lastScorePercent: scorePercent,
            masteryPercent: Math.round(tp.masteryPercent * 0.65 + scorePercent * 0.35),
            lastStudiedAt: today,
          }
        : tp
    ),
    recentSessions: [
      {
        id: `sess-assess-${Date.now()}`,
        topicId,
        topicTitle: DEMO_LESSONS[topicId].title,
        activityType: 'assessment',
        activityLabel: {
          en: `${difficultyFilter === 'all' ? 'Full' : difficultyFilter} assessment`,
          ta: `${difficultyFilter === 'all' ? 'முழு' : difficultyFilter} மதிப்பீடு`,
        },
        durationMinutes: Math.max(4, totalQuestions * 2),
        occurredAt: today,
        outcome: {
          en: `Scored ${correctCount}/${totalQuestions} (${scorePercent}%)`,
          ta: `${correctCount}/${totalQuestions} மதிப்பெண் (${scorePercent}%)`,
        },
        status: scorePercent >= 70 ? 'completed' : 'needs-review',
      },
      ...demoProgress.recentSessions.slice(0, 7),
    ],
  };

  demoProgress.overallMasteryPercent = Math.round(
    demoProgress.topicProgress.reduce((acc, item) => acc + item.masteryPercent, 0) /
      demoProgress.topicProgress.length
  );

  return wrapDemo({
    attemptId: newRecord.id,
    topicId,
    difficultyFilter,
    totalQuestions,
    correctCount,
    scorePercent,
    submittedAt: new Date().toISOString(),
    feedback,
    detectedMisconceptionIds,
    isDemoRecord: true,
  });
}

export async function fetchDiagnoses(
  topicId?: TopicId
): Promise<ApiResponse<MisconceptionDiagnosis[]>> {
  if (!API_CONFIG.useDemoData) {
    const query = topicId ? `?topic_id=${encodeURIComponent(topicId)}` : '';
    const data = await apiRequest<MisconceptionDiagnosis[]>(`/api/v1/diagnoses${query}`);
    return wrapLive(data);
  }
  await delay(120);
  const list = topicId ? demoDiagnoses.filter((d) => d.topicId === topicId) : demoDiagnoses;
  return wrapDemo(list.map((d) => ({ ...d })));
}

export async function submitReassessment(
  diagnosisId: string,
  selectedOptionId: string
): Promise<ApiResponse<ReassessmentOutcome>> {
  if (!API_CONFIG.useDemoData) {
    const data = await apiRequest<ReassessmentOutcome>('/api/v1/adapt/reassess', {
      method: 'POST',
      body: { diagnosis_id: diagnosisId, selected_option_id: selectedOptionId },
    });
    return wrapLive(data);
  }

  await delay(180);
  const target = demoDiagnoses.find((d) => d.id === diagnosisId);
  if (!target) {
    throw new LearnMateApiError({
      code: 'DIAGNOSIS_NOT_FOUND',
      message: 'The selected learning diagnosis record could not be found.',
      retryable: false,
    });
  }

  const isCorrect = target.reassessmentQuestion.correctOptionId === selectedOptionId;
  if (isCorrect && !target.resolved) {
    demoDiagnoses = demoDiagnoses.map((item) =>
      item.id === diagnosisId
        ? { ...item, resolved: true, lastUpdated: new Date().toISOString().slice(0, 10) }
        : item
    );

    const openCount = demoDiagnoses.filter(
      (item) => item.topicId === target.topicId && !item.resolved
    ).length;

    demoProgress = {
      ...demoProgress,
      resolvedMisconceptionsCount: demoDiagnoses.filter((d) => d.resolved).length,
      topicProgress: demoProgress.topicProgress.map((tp) =>
        tp.topicId === target.topicId
          ? {
              ...tp,
              openMisconceptions: openCount,
              masteryPercent: Math.min(100, tp.masteryPercent + 6),
              lastStudiedAt: new Date().toISOString().slice(0, 10),
            }
          : tp
      ),
      recentSessions: [
        {
          id: `sess-adapt-${Date.now()}`,
          topicId: target.topicId,
          topicTitle: DEMO_LESSONS[target.topicId].title,
          activityType: 'adaptation',
          activityLabel: {
            en: 'Reassessment completed',
            ta: 'மறுமதிப்பீடு முடிந்தது',
          },
          durationMinutes: 5,
          occurredAt: new Date().toISOString().slice(0, 10),
          outcome: {
            en: 'Concept clarified and marked resolved',
            ta: 'கருத்து தெளிவாகி தீர்க்கப்பட்டதாக குறிக்கப்பட்டது',
          },
          status: 'completed',
        },
        ...demoProgress.recentSessions.slice(0, 7),
      ],
    };
  }

  return wrapDemo({
    diagnosisId,
    selectedOptionId,
    isCorrect,
    feedback: target.reassessmentQuestion.explanation,
    updatedResolved: isCorrect ? true : target.resolved,
  });
}

export async function fetchProgressSummary(): Promise<ApiResponse<LearnerProgressSummary>> {
  if (!API_CONFIG.useDemoData) {
    const data = await apiRequest<LearnerProgressSummary>('/api/v1/progress');
    return wrapLive(data);
  }
  await delay(140);
  return wrapDemo(structuredClone(demoProgress));
}

export function loadAccessibilityPreferences(): AccessibilityPreferences {
  try {
    const raw = window.localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return DEFAULT_ACCESSIBILITY_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<AccessibilityPreferences>;
    return {
      ...DEFAULT_ACCESSIBILITY_PREFERENCES,
      ...parsed,
    };
  } catch {
    return DEFAULT_ACCESSIBILITY_PREFERENCES;
  }
}

export async function saveAccessibilityPreferences(
  prefs: AccessibilityPreferences
): Promise<ApiResponse<AccessibilityPreferences>> {
  try {
    window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }

  if (!API_CONFIG.useDemoData) {
    const data = await apiRequest<AccessibilityPreferences>('/api/v1/preferences', {
      method: 'PUT',
      body: prefs,
    });
    return wrapLive(data);
  }

  return wrapDemo(prefs);
}

export function exportProgressCsv(summary: LearnerProgressSummary): string {
  const header = [
    'Record Type',
    'Topic',
    'Difficulty',
    'Score Percent',
    'Correct',
    'Total',
    'Date',
    'Teaching Method',
  ];
  const rows = summary.assessmentHistory.map((item) => [
    'Assessment',
    item.topicTitle.en,
    item.difficulty,
    `${item.scorePercent}%`,
    String(item.correctCount),
    String(item.totalQuestions),
    item.takenAt,
    item.methodBeforeQuiz,
  ]);
  const masteryRows = summary.topicProgress.map((item) => [
    'Topic Mastery',
    item.title.en,
    'n/a',
    `${item.masteryPercent}%`,
    String(item.lessonsCompleted),
    String(item.lessonsTotal),
    item.lastStudiedAt,
    item.preferredMethod,
  ]);

  return [header, ...masteryRows, ...rows]
    .map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(','))
    .join('\n');
}

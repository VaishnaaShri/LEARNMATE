export type SupportedLanguage = 'en' | 'ta';

export type ScreenId =
  | 'dashboard'
  | 'materials'
  | 'learn'
  | 'assess'
  | 'adapt'
  | 'progress'
  | 'accessibility';

export type TopicId = 'ohms-law' | 'series-circuits' | 'parallel-circuits';

export type DifficultyLevel = 'basic' | 'intermediate' | 'advanced';

export type TeachingMethod =
  | 'analogy'
  | 'step-by-step'
  | 'formula-first'
  | 'tactile-spatial';

export type ContrastMode = 'standard' | 'high-light' | 'high-dark';

export type TextScale = 1 | 1.15 | 1.3 | 1.5;

export type LineSpacingMode = 'standard' | 'generous';

export type PreviewDataState = 'normal' | 'loading' | 'error' | 'empty';

export interface LocalizedText {
  en: string;
  ta: string;
}

export interface ApiError {
  code: string;
  message: string;
  status?: number;
  retryable: boolean;
}

export interface ApiResponse<T> {
  data: T;
  isDemoData: boolean;
  source: 'demo' | 'fastapi';
  fetchedAt: string;
}

export type AsyncStatus = 'idle' | 'loading' | 'success' | 'error';

export type DocumentKind = 'pdf' | 'photo';

export type DocumentProcessingStatus =
  | 'ready'
  | 'pending-ocr'
  | 'demo-reference'
  | 'needs-review';

export interface StudyDocument {
  id: string;
  title: string;
  fileName: string;
  kind: DocumentKind;
  mimeType: string;
  sizeBytes: number;
  topicId: TopicId;
  uploadedAt: string;
  pageCount?: number;
  status: DocumentProcessingStatus;
  altText?: string;
  previewUrl?: string;
  sourceSummary: LocalizedText;
  isDemoRecord: boolean;
}

export interface DocumentUploadPayload {
  title: string;
  topicId: TopicId;
  kind: DocumentKind;
  file: File;
  altText?: string;
}

export interface SourceReference {
  id: string;
  documentId: string;
  documentTitle: string;
  location: string;
  excerpt: LocalizedText;
}

export interface LessonSection {
  id: string;
  order: number;
  heading: LocalizedText;
  simplifiedNote: LocalizedText;
  keyFormula?: string;
  formulaReading?: LocalizedText;
  takeaway: LocalizedText;
  sourceRefIds: string[];
}

export interface SpatialNodeDescription {
  id: string;
  label: string;
  position: LocalizedText;
  role: LocalizedText;
  connection: LocalizedText;
}

export interface Lesson {
  id: string;
  topicId: TopicId;
  title: LocalizedText;
  subtitle: LocalizedText;
  estimatedMinutes: number;
  summary: LocalizedText;
  coreEquation: string;
  sections: LessonSection[];
  sourceReferences: SourceReference[];
  spatialWalkthrough: SpatialNodeDescription[];
  isDemoRecord: boolean;
}

export interface QuestionOption {
  id: string;
  label: LocalizedText;
}

export interface Question {
  id: string;
  topicId: TopicId;
  difficulty: DifficultyLevel;
  prompt: LocalizedText;
  options: QuestionOption[];
  correctOptionId: string;
  explanation: LocalizedText;
  misconceptionTag?: string;
  sourceRefLabel: string;
}

export interface AssessmentAttemptAnswer {
  questionId: string;
  selectedOptionId: string;
}

export interface QuestionFeedback {
  questionId: string;
  selectedOptionId: string;
  correctOptionId: string;
  isCorrect: boolean;
  explanation: LocalizedText;
  misconceptionTag?: string;
}

export interface AssessmentResult {
  attemptId: string;
  topicId: TopicId;
  difficultyFilter: DifficultyLevel | 'all';
  totalQuestions: number;
  correctCount: number;
  scorePercent: number;
  submittedAt: string;
  feedback: QuestionFeedback[];
  detectedMisconceptionIds: string[];
  isDemoRecord: boolean;
}

export interface AdaptiveExplanation {
  method: TeachingMethod;
  title: LocalizedText;
  body: LocalizedText;
  workedExample: LocalizedText;
  whenHelpful: LocalizedText;
}

export interface MisconceptionDiagnosis {
  id: string;
  topicId: TopicId;
  conceptTitle: LocalizedText;
  observedMistake: LocalizedText;
  whyItHappens: LocalizedText;
  severity: 'moderate' | 'priority';
  recommendedMethod: TeachingMethod;
  sourceHint: string;
  resolved: boolean;
  lastUpdated: string;
  explanations: AdaptiveExplanation[];
  reassessmentQuestion: Question;
  isDemoRecord: boolean;
}

export interface ReassessmentOutcome {
  diagnosisId: string;
  selectedOptionId: string;
  isCorrect: boolean;
  feedback: LocalizedText;
  updatedResolved: boolean;
}

export interface TopicProgress {
  topicId: TopicId;
  title: LocalizedText;
  masteryPercent: number;
  lessonsCompleted: number;
  lessonsTotal: number;
  lastScorePercent: number;
  openMisconceptions: number;
  preferredMethod: TeachingMethod;
  lastStudiedAt: string;
}

export interface LearningSession {
  id: string;
  topicId: TopicId;
  topicTitle: LocalizedText;
  activityType: 'lesson' | 'assessment' | 'adaptation' | 'upload';
  activityLabel: LocalizedText;
  durationMinutes: number;
  occurredAt: string;
  outcome: LocalizedText;
  status: 'completed' | 'in-progress' | 'needs-review';
}

export interface AssessmentHistoryRecord {
  id: string;
  topicId: TopicId;
  topicTitle: LocalizedText;
  difficulty: DifficultyLevel | 'all';
  correctCount: number;
  totalQuestions: number;
  scorePercent: number;
  takenAt: string;
  methodBeforeQuiz: TeachingMethod;
}

export interface TeachingMethodMetric {
  method: TeachingMethod;
  label: LocalizedText;
  sessionsCount: number;
  averageReassessmentGain: number;
  averageRetentionPercent: number;
  bestForTopics: LocalizedText;
}

export interface LearnerProgressSummary {
  learnerName: string;
  termLabel: string;
  overallMasteryPercent: number;
  studyMinutesThisWeek: number;
  completedAssessmentsCount: number;
  resolvedMisconceptionsCount: number;
  totalMisconceptionsCount: number;
  topicProgress: TopicProgress[];
  recentSessions: LearningSession[];
  assessmentHistory: AssessmentHistoryRecord[];
  teachingMethodMetrics: TeachingMethodMetric[];
  isDemoRecord: boolean;
}

export interface AccessibilityPreferences {
  contrastMode: ContrastMode;
  textScale: TextScale;
  lineSpacing: LineSpacingMode;
  preferredLanguage: SupportedLanguage;
  underlineLinks: boolean;
  reducedMotion: boolean;
  autoReadOnChange: boolean;
  speechRate: number;
  keyboardHintsVisible: boolean;
}

export interface BackendIntegrationInfo {
  apiBaseUrl: string;
  demoMode: boolean;
  supabaseConfigured: boolean;
  plannedEndpoints: string[];
  plannedTables: string[];
  plannedStorageBuckets: string[];
}

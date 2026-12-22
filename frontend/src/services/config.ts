import type { BackendIntegrationInfo } from '../types/learnmate';

const rawApiUrl = (import.meta.env.VITE_API_BASE_URL ?? '').trim();
const rawSupabaseUrl = (import.meta.env.VITE_SUPABASE_URL ?? '').trim();
const supabasePublishableKey =
  (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? '').trim() ||
  (import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim();
const rawDemoFlag = (import.meta.env.VITE_USE_DEMO_DATA ?? 'true').trim().toLowerCase();

export const API_CONFIG = {
  baseUrl: rawApiUrl.replace(/\/+$/, ''),
  timeoutMs: 12000,
  useDemoData: rawApiUrl.length === 0 || rawDemoFlag !== 'false',
  usePrivateDocuments: Boolean(rawSupabaseUrl && supabasePublishableKey && (import.meta.env.DEV || rawApiUrl)),
  supabaseUrl: rawSupabaseUrl,
  supabasePublishableKey,
} as const;

export const BACKEND_INTEGRATION_INFO: BackendIntegrationInfo = {
  apiBaseUrl: API_CONFIG.baseUrl || 'Not configured (demo mode)',
  demoMode: API_CONFIG.useDemoData,
  supabaseConfigured: Boolean(API_CONFIG.supabaseUrl && API_CONFIG.supabasePublishableKey),
  plannedEndpoints: [
    'GET /api/v1/dashboard',
    'GET /api/v1/documents',
    'POST /api/v1/documents',
    'DELETE /api/v1/documents/{document_id}',
    'GET /api/v1/lessons/{topic_id}',
    'GET /api/v1/assessments',
    'POST /api/v1/assessments/submit',
    'GET /api/v1/diagnoses',
    'POST /api/v1/adapt/reassess',
    'GET /api/v1/progress',
    'GET /api/v1/preferences',
    'PUT /api/v1/preferences',
  ],
  plannedTables: [
    'profiles',
    'study_documents',
    'lessons',
    'assessments',
    'assessment_attempts',
    'misconception_diagnoses',
    'learning_sessions',
    'accessibility_preferences',
  ],
  plannedStorageBuckets: ['course-pdfs', 'lecture-photos', 'audio-narrations'],
};

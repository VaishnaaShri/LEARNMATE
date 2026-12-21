/**
 * Planned Supabase Integration Contract
 * -------------------------------------
 * Supabase will provide authentication, PostgreSQL persistence, and file storage
 * in a later backend phase. Firebase is intentionally NOT used in this project.
 *
 * Replace these stub helpers with `@supabase/supabase-js` once environment
 * variables (`VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`) are supplied.
 */

import { API_CONFIG } from './config';

export interface SupabaseAuthSessionStub {
  userId: string;
  email: string;
  accessToken: string;
}

export async function getSupabaseAccessToken(): Promise<string | null> {
  if (!API_CONFIG.supabaseUrl || !API_CONFIG.supabaseAnonKey) {
    return null;
  }
  // Future implementation:
  // const { data } = await supabase.auth.getSession();
  // return data.session?.access_token ?? null;
  return null;
}

export const SUPABASE_PLANNED_BUCKETS = {
  pdfs: 'course-pdfs',
  photos: 'lecture-photos',
  audio: 'audio-narrations',
} as const;

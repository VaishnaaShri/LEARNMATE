import { createClient } from '@supabase/supabase-js';
import { API_CONFIG } from './config';

export const supabase =
  API_CONFIG.supabaseUrl && API_CONFIG.supabasePublishableKey
    ? createClient(API_CONFIG.supabaseUrl, API_CONFIG.supabasePublishableKey)
    : null;

export async function getSupabaseAccessToken(): Promise<string | null> {
  if (!supabase) return null;

  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
}

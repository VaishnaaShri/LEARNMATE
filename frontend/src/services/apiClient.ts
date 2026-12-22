import { API_CONFIG } from './config';
import { getSupabaseAccessToken } from './supabaseClient';
import type { ApiError } from '../types/learnmate';

export class LearnMateApiError extends Error {
  public readonly code: string;
  public readonly status?: number;
  public readonly retryable: boolean;

  constructor(details: ApiError) {
    super(details.message);
    this.name = 'LearnMateApiError';
    this.code = details.code;
    this.status = details.status;
    this.retryable = details.retryable;
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  isFormData?: boolean;
  signal?: AbortSignal;
  responseType?: 'blob';
  timeoutMs?: number;
}

/**
 * Typed HTTP client targeting the external Python FastAPI backend.
 * Automatically attaches Supabase Bearer tokens when authentication is wired.
 */
export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  if (!API_CONFIG.baseUrl && !import.meta.env.DEV) {
    throw new LearnMateApiError({
      code: 'BACKEND_NOT_CONFIGURED',
      message: 'Python FastAPI backend URL is not configured. Using demonstration data instead.',
      retryable: false,
    });
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), options.timeoutMs ?? API_CONFIG.timeoutMs);

  const onExternalAbort = () => controller.abort();
  options.signal?.addEventListener('abort', onExternalAbort);

  try {
    const token = await getSupabaseAccessToken();
    const headers: Record<string, string> = {};

    if (options.body !== undefined && !options.isFormData) {
      headers['Content-Type'] = 'application/json';
    }
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_CONFIG.baseUrl}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.body
        ? options.isFormData
          ? (options.body as FormData)
          : JSON.stringify(options.body)
        : undefined,
      signal: controller.signal,
    });

    if (!response.ok) {
      let detail = `Request failed with status ${response.status}.`;
      try {
        const parsed = await response.json();
        if (typeof parsed?.detail === 'string') {
          detail = parsed.detail;
        } else if (typeof parsed?.message === 'string') {
          detail = parsed.message;
        }
      } catch {
        // Keep default status message
      }
      throw new LearnMateApiError({
        code: `HTTP_${response.status}`,
        message: detail,
        status: response.status,
        retryable: response.status >= 500 || response.status === 429,
      });
    }

    if (response.status === 204) {
      return undefined as T;
    }

    if (options.responseType === 'blob') {
      return (await response.blob()) as T;
    }

    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof LearnMateApiError) {
      throw error;
    }
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new LearnMateApiError({
        code: 'REQUEST_TIMEOUT',
        message: 'The request timed out while contacting the learning server. Please try again.',
        retryable: true,
      });
    }
    throw new LearnMateApiError({
      code: 'NETWORK_ERROR',
      message: 'Unable to reach the FastAPI server. Check your connection and try again.',
      retryable: true,
    });
  } finally {
    window.clearTimeout(timer);
    options.signal?.removeEventListener('abort', onExternalAbort);
  }
}

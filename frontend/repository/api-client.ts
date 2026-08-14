/**
 * Base API client — fetch wrapper with auth header injection and structured error handling.
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function apiClient<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = typeof window !== 'undefined'
    ? localStorage.getItem('access_token')
    : null;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    if (res.status === 401 && typeof window !== 'undefined' && window.location.pathname !== '/login') {
      localStorage.removeItem('access_token');
      window.location.href = '/login';
    }

    const error = await res.json().catch(() => ({}));
    const message = error.detail || (Array.isArray(error) ? error[0]?.msg : 'Request failed');
    throw new ApiError(res.status, typeof message === 'string' ? message : 'Request failed');
  }

  // Handle empty responses (like 204 No Content)
  if (res.status === 204) {
    return null as T;
  }

  return res.json();
}

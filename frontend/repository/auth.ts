/**
 * Auth repository — real JWT authentication via FastAPI backend.
 */

import { apiClient } from './api-client';
import type { LoginResponse, User } from '@/types';

function parseJwt(token: string): Record<string, unknown> | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}

export async function login(
  email: string,
  password: string
): Promise<{ token: LoginResponse; user: User }> {
  const token = await apiClient<LoginResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
  });

  const payload = parseJwt(token.access_token);
  if (!payload) {
    throw new Error('Failed to parse authentication token');
  }

  const user: User = {
    id: (payload.sub as string) || '',
    email: (payload.email as string) || email,
    role: (payload.role as User['role']) || 'viewer',
    tenant_id: (payload.tenant_id as string) || '',
    tenant_name: (payload.tenant_name as string) || 'Agency',
  };

  return { token, user };
}

export async function getMe(): Promise<User> {
  return apiClient<User>('/auth/me');
}

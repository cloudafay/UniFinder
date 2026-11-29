// Tip güvenli API istemcisi (Otomatik JWT yenileme destekli)
import { tokenStorage } from './secureStorage';

export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '') || 'http://localhost:8787';

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function rawRequest<T>(path: string, init: RequestInit = {}, auth = true): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(init.headers as Record<string, string> | undefined),
  };

  if (auth) {
    const { accessToken } = await tokenStorage.getTokens();
    if (!accessToken) {
      throw new ApiError(401, 'Demo önizleme modunda canlı oturum bulunmuyor.');
    }
    headers.Authorization = `Bearer ${accessToken}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, { ...init, headers });

  if (response.status === 401 && auth) {
    const refreshed = await tryRefreshSession();
    if (refreshed) {
      return rawRequest<T>(path, init, true);
    }
  }

  const data = (await response.json().catch(() => ({}))) as { error?: string } & T;
  if (!response.ok) {
    throw new ApiError(response.status, data.error || 'Sunucu isteği başarısız oldu.');
  }

  return data;
}

async function tryRefreshSession(): Promise<boolean> {
  const { refreshToken } = await tokenStorage.getTokens();
  if (!refreshToken) return false;

  const res = await fetch(`${API_BASE_URL}/v1/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  });

  if (!res.ok) {
    await tokenStorage.clearTokens();
    return false;
  }

  const data = (await res.json()) as { accessToken?: string; refreshToken?: string };
  if (data.accessToken && data.refreshToken) {
    await tokenStorage.setTokens(data.accessToken, data.refreshToken);
    return true;
  }

  return false;
}

export const apiClient = {
  get: <T>(path: string, auth = true) => rawRequest<T>(path, { method: 'GET' }, auth),
  post: <T>(path: string, body?: unknown, auth = true) =>
    rawRequest<T>(path, { method: 'POST', body: body ? JSON.stringify(body) : undefined }, auth),
  patch: <T>(path: string, body?: unknown, auth = true) =>
    rawRequest<T>(path, { method: 'PATCH', body: body ? JSON.stringify(body) : undefined }, auth),
  delete: <T>(path: string, auth = true) => rawRequest<T>(path, { method: 'DELETE' }, auth),
};

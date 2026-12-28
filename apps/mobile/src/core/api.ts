import Constants from 'expo-constants';
import { Platform } from 'react-native';

function resolveApiRootUrl(): string {
  // Main production server
  return 'http://13.50.226.82:5000';

  /* Local development fallback:
  if (Platform.OS === 'web') {
    return 'http://localhost:5000';
  }
  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const lanIp = hostUri.split(':')[0];
    if (lanIp && lanIp !== '127.0.0.1' && lanIp !== 'localhost') {
      return `http://${lanIp}:5000`;
    }
  }
  return Platform.OS === 'android' ? 'http://10.0.2.2:5000' : 'http://localhost:5000';
  */
}

export const API_ROOT_URL = resolveApiRootUrl();
export const API_BASE_URL = `${API_ROOT_URL}/api/v1`;

export async function apiRequest<T>(
  path: string,
  options: { method?: string; token?: string; body?: unknown } = {},
): Promise<T | null> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);
    const res = await fetch(`${API_BASE_URL}${path}`, {
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function apiRequestDetailed<T>(
  path: string,
  options: { method?: string; token?: string; body?: unknown } = {},
): Promise<{ ok: boolean; data: T | null; error?: string }> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(`${API_BASE_URL}${path}`, {
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    });
    clearTimeout(timer);
    const json = await res.json().catch(() => null);
    if (!res.ok) {
      const msg = json?.error?.message || json?.message || 'Request failed';
      return { ok: false, data: null, error: String(msg) };
    }
    return { ok: true, data: json as T };
  } catch {
    return { ok: false, data: null, error: `Cannot reach backend at ${API_ROOT_URL}` };
  }
}

type AuthLockedListener = () => void;

let authLockedListener: AuthLockedListener | null = null;
let memorySessionToken: string | null = null;

export function setAuthLockedListener(listener: AuthLockedListener | null) {
  authLockedListener = listener;
}

export function setSessionToken(token: string | null) {
  memorySessionToken = token && token.trim().length >= 32 ? token.trim() : null;
}

export function getSessionToken(): string | null {
  return memorySessionToken;
}

export async function apiRequest<T>(
  path: string,
  options: {
    method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
    body?: unknown;
    role?: string;
    suppressAuthRedirect?: boolean;
  } = {}
): Promise<T> {
  const { method = 'GET', body, role = 'CFO', suppressAuthRedirect = false } = options;
  const headers: Record<string, string> = {
    'X-EIOS-Role': role,
    'X-Requested-With': 'XMLHttpRequest',
  };
  if (memorySessionToken) {
    headers['Authorization'] = `Bearer ${memorySessionToken}`;
  }
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`/api/v1${path}`, {
    method,
    headers,
    credentials: 'same-origin',
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && data?.code === 'PIN_REQUIRED' && !suppressAuthRedirect) {
      memorySessionToken = null;
      authLockedListener?.();
    }
    const err = new Error(data.error || `Request failed (${res.status})`) as Error & {
      status?: number;
      code?: string;
      retryAfterSeconds?: number;
      attemptsRemaining?: number;
    };
    err.status = res.status;
    err.code = data?.code;
    err.retryAfterSeconds = data?.retryAfterSeconds;
    err.attemptsRemaining = data?.attemptsRemaining;
    throw err;
  }
  return data as T;
}

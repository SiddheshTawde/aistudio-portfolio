export class ApiError extends Error {
  status: number;
  details?: Record<string, string[]>;

  constructor(
    message: string,
    status: number,
    details?: Record<string, string[]>
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

interface RequestOptions extends Omit<RequestInit, 'headers'> {
  headers?: Record<string, string>;
  bearerToken?: string | null;
}

export async function apiRequest<T>(
  url: string,
  options: RequestOptions = {}
): Promise<T> {
  const { bearerToken, headers, ...rest } = options;

  const finalHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(headers ?? {}),
  };

  if (bearerToken) {
    finalHeaders.Authorization = `Bearer ${bearerToken}`;
  }

  const response = await fetch(url, {
    ...rest,
    headers: finalHeaders,
  });

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const errObj =
      payload && typeof payload === 'object'
        ? (payload as { error?: string; details?: Record<string, string[]> })
        : null;
    throw new ApiError(
      errObj?.error || 'Something went wrong. Please try again.',
      response.status,
      errObj?.details
    );
  }

  return payload as T;
}

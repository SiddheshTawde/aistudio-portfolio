import { apiRequest } from '@/lib/api/client';
import type {
  ContactMessage,
  OwnerSessionResponse,
  OwnerStatus,
} from '@/lib/types';

export async function fetchOwnerStatus(
  token: string | null
): Promise<OwnerStatus> {
  return apiRequest<OwnerStatus>('/api/owner/status', {
    method: 'GET',
    cache: 'no-store',
    bearerToken: token,
  });
}

export async function setupOwnerPasscode(
  passcode: string
): Promise<OwnerSessionResponse> {
  return apiRequest<OwnerSessionResponse>('/api/owner/setup', {
    method: 'POST',
    body: JSON.stringify({ passcode }),
  });
}

export async function loginOwner(
  passcode: string
): Promise<OwnerSessionResponse> {
  return apiRequest<OwnerSessionResponse>('/api/owner/login', {
    method: 'POST',
    body: JSON.stringify({ passcode }),
  });
}

export async function logoutOwner(token: string | null): Promise<void> {
  await apiRequest<{ ok: boolean }>('/api/owner/logout', {
    method: 'POST',
    bearerToken: token,
  });
}

export async function fetchOwnerMessages(
  token: string
): Promise<ContactMessage[]> {
  const data = await apiRequest<{ messages: ContactMessage[] }>(
    '/api/owner/messages',
    {
      method: 'GET',
      cache: 'no-store',
      bearerToken: token,
    }
  );
  return data.messages;
}

export async function deleteOwnerMessage(params: {
  id: number;
  token: string;
}): Promise<{ deletedId: number }> {
  return apiRequest<{ deletedId: number }>(
    `/api/owner/messages/${params.id}`,
    {
      method: 'DELETE',
      bearerToken: params.token,
    }
  );
}

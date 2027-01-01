import { apiRequest } from '@/lib/api/client';
import type { ContactConfirmation, ContactPayload } from '@/lib/types';

export async function submitContactMessage(
  payload: ContactPayload
): Promise<ContactConfirmation> {
  const data = await apiRequest<{ confirmation: ContactConfirmation }>(
    '/api/contact',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    }
  );
  return data.confirmation;
}

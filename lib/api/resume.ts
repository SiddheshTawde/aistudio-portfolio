import { apiRequest } from '@/lib/api/client';
import type { GenerateResumeResponse } from '@/lib/types';

export async function generateTailoredResumePdf(params: {
  targetRole: string;
  jobDescription: string;
}): Promise<GenerateResumeResponse> {
  return apiRequest<GenerateResumeResponse>('/api/resume/generate', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}

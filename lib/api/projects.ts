import { apiRequest } from '@/lib/api/client';
import type { Project, ProjectPayload } from '@/lib/types';

export async function fetchProjects(): Promise<Project[]> {
  const data = await apiRequest<{ projects: Project[] }>('/api/projects', {
    method: 'GET',
    cache: 'no-store',
  });
  return data.projects;
}

export async function createProject(params: {
  payload: ProjectPayload;
  token: string;
}): Promise<Project> {
  const data = await apiRequest<{ project: Project }>('/api/projects', {
    method: 'POST',
    body: JSON.stringify(params.payload),
    bearerToken: params.token,
  });
  return data.project;
}

export async function updateProject(params: {
  id: number;
  payload: ProjectPayload;
  token: string;
}): Promise<Project> {
  const data = await apiRequest<{ project: Project }>(
    `/api/projects/${params.id}`,
    {
      method: 'PATCH',
      body: JSON.stringify(params.payload),
      bearerToken: params.token,
    }
  );
  return data.project;
}

export async function deleteProject(params: {
  id: number;
  token: string;
}): Promise<{ deletedId: number }> {
  return apiRequest<{ deletedId: number }>(`/api/projects/${params.id}`, {
    method: 'DELETE',
    bearerToken: params.token,
  });
}

export const queryKeys = {
  projects: {
    all: ['projects'] as const,
    list: () => [...queryKeys.projects.all, 'list'] as const,
    detail: (id: number) => [...queryKeys.projects.all, 'detail', id] as const,
  },
  owner: {
    all: ['owner'] as const,
    status: (hasToken: boolean) =>
      [...queryKeys.owner.all, 'status', hasToken] as const,
    messages: (hasToken: boolean) =>
      [...queryKeys.owner.all, 'messages', hasToken] as const,
  },
};

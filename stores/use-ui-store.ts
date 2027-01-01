'use client';

import { create } from 'zustand';

type PendingOwnerAction =
  | 'create'
  | 'inbox'
  | { type: 'edit'; projectId: number }
  | { type: 'delete'; projectId: number }
  | null;

interface UiState {
  selectedProjectId: number | null;
  editingProjectId: number | null;
  deletingProjectId: number | null;
  isEditorOpen: boolean;
  isInboxOpen: boolean;
  isOwnerDialogOpen: boolean;
  isResumeDialogOpen: boolean;
  pendingOwnerAction: PendingOwnerAction;
  ownerToken: string | null;
  openCaseStudy: (projectId: number) => void;
  closeCaseStudy: () => void;
  openCreateEditor: () => void;
  openEditEditor: (projectId: number) => void;
  closeEditor: () => void;
  openDeleteConfirm: (projectId: number) => void;
  closeDeleteConfirm: () => void;
  openInbox: () => void;
  closeInbox: () => void;
  openResumeDialog: () => void;
  closeResumeDialog: () => void;
  openOwnerDialog: (pendingAction?: PendingOwnerAction) => void;
  closeOwnerDialog: () => void;
  setOwnerToken: (token: string | null) => void;
  clearOwnerSession: () => void;
}

export const useUiStore = create<UiState>((set) => ({
  selectedProjectId: null,
  editingProjectId: null,
  deletingProjectId: null,
  isEditorOpen: false,
  isInboxOpen: false,
  isOwnerDialogOpen: false,
  isResumeDialogOpen: false,
  pendingOwnerAction: null,
  ownerToken: null,
  openCaseStudy: (projectId) => set({ selectedProjectId: projectId }),
  closeCaseStudy: () => set({ selectedProjectId: null }),
  openCreateEditor: () => set({ editingProjectId: null, isEditorOpen: true }),
  openEditEditor: (projectId) =>
    set({ editingProjectId: projectId, isEditorOpen: true }),
  closeEditor: () => set({ editingProjectId: null, isEditorOpen: false }),
  openDeleteConfirm: (projectId) => set({ deletingProjectId: projectId }),
  closeDeleteConfirm: () => set({ deletingProjectId: null }),
  openInbox: () => set({ isInboxOpen: true }),
  closeInbox: () => set({ isInboxOpen: false }),
  openResumeDialog: () => set({ isResumeDialogOpen: true }),
  closeResumeDialog: () => set({ isResumeDialogOpen: false }),
  openOwnerDialog: (pendingAction = null) =>
    set({ isOwnerDialogOpen: true, pendingOwnerAction: pendingAction }),
  closeOwnerDialog: () =>
    set({ isOwnerDialogOpen: false, pendingOwnerAction: null }),
  setOwnerToken: (ownerToken) => set({ ownerToken }),
  clearOwnerSession: () =>
    set({
      ownerToken: null,
      isEditorOpen: false,
      isInboxOpen: false,
      editingProjectId: null,
      deletingProjectId: null,
    }),
}));

'use client';

import * as React from 'react';
import { usePreferencesStore } from '@/stores/use-preferences-store';
import type { RoleFocus } from '@/lib/types';

const VALID_ROLES = new Set<RoleFocus>(['base', 'frontend', 'fullstack', 'ai']);

/**
 * Reads an initial ?role= query parameter once on mount and keeps the browser
 * address bar updated cleanly whenever the visitor selects a role lens so
 * tailored links can be shared directly.
 */
export function RoleUrlSync() {
  const roleFocus = usePreferencesStore((state) => state.roleFocus);
  const setRoleFocus = usePreferencesStore((state) => state.setRoleFocus);
  const hydratedRef = React.useRef(false);

  React.useEffect(() => {
    if (hydratedRef.current) return;
    hydratedRef.current = true;
    const params = new URLSearchParams(window.location.search);
    const raw = params.get('role') as RoleFocus | null;
    if (raw && VALID_ROLES.has(raw) && raw !== 'base') {
      setRoleFocus(raw);
    }
  }, [setRoleFocus]);

  React.useEffect(() => {
    if (!hydratedRef.current) return;
    const url = new URL(window.location.href);
    const current = url.searchParams.get('role');
    if (roleFocus === 'base') {
      if (!current) return;
      url.searchParams.delete('role');
      window.history.replaceState({}, '', url.toString());
    } else if (current !== roleFocus) {
      url.searchParams.set('role', roleFocus);
      window.history.replaceState({}, '', url.toString());
    }
  }, [roleFocus]);

  return null;
}

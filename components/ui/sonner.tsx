'use client';

import { Toaster as Sonner, type ToasterProps } from 'sonner';
import { usePreferencesStore } from '@/stores/use-preferences-store';

export function Toaster({ ...props }: ToasterProps) {
  const theme = usePreferencesStore((state) => state.theme);

  return (
    <Sonner
      theme={theme}
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            'group toast bg-card text-foreground border border-border shadow-md rounded-lg font-sans',
          description: 'text-muted-foreground',
          actionButton: 'bg-primary text-primary-foreground',
          cancelButton: 'bg-secondary text-secondary-foreground',
        },
      }}
      {...props}
    />
  );
}

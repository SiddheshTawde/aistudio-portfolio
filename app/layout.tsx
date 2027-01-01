import type { Metadata } from 'next';
import { AppProviders } from '@/components/providers/app-providers';
import './globals.css';

export const metadata: Metadata = {
  title: 'Siddhesh Tawde — Engineering Portfolio',
  description:
    'Senior Software Engineer specializing in front-end architecture, full-stack systems, and applied AI.',
  openGraph: {
    title: 'Siddhesh Tawde — Engineering Portfolio',
    description:
      'Senior Software Engineer specializing in front-end architecture, full-stack systems, and applied AI.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Siddhesh Tawde — Engineering Portfolio',
    description:
      'Senior Software Engineer specializing in front-end architecture, full-stack systems, and applied AI.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400..600&family=IBM+Plex+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
        />
      </head>
      <body suppressHydrationWarning>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}

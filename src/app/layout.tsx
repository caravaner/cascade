import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: 'PlatformGuard — Trust & Safety and AI governance risk assessment',
  description:
    'An open-source framework and tool for assessing Trust & Safety and AI governance risk across nine categories, pairing deterministic scoring with AI-generated analysis.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}

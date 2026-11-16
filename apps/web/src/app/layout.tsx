import type { Metadata } from 'next';

import './globals.css';

export const metadata: Metadata = {
  title: 'English AI Tutor',
  description: 'Local-first AI English conversation tutor',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

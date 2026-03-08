import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'ShortXrama Web',
  description: 'Porting dari aplikasi Kotlin/Jetpack Compose ke Next.js'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>
        <main className="container">{children}</main>
      </body>
    </html>
  );
}

import type { Metadata } from 'next';
import { baseMetadata } from '@/lib/metadata';
import '../globals.css';

export const metadata: Metadata = {
  ...baseMetadata,
  description: '我開發實用的軟件產品與工具。Nexa Home 與 EVA Archive。',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-Hant">
      <body>{children}</body>
    </html>
  );
}

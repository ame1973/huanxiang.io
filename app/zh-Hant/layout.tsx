import type { Metadata } from 'next';
import { baseMetadata } from '@/lib/metadata';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/700.css';
import '@fontsource/jetbrains-mono/800.css';
import '../globals.css';

export const metadata: Metadata = {
  ...baseMetadata,
  description: '專注開發自架軟件與多語言平台，重視可靠性與長期維護。Nexa Home 與 EVA Archive。',
  openGraph: {
    title: 'HuanXiang / Jimmy',
    description: '專注開發自架軟件與多語言平台，重視可靠性與長期維護。Nexa Home 與 EVA Archive。',
    url: 'https://huanxiang.io/zh-Hant/',
    siteName: 'huanxiang.io',
    type: 'website',
    images: [{ url: '/og.png', width: 1200, height: 630, alt: 'HuanXiang / Jimmy' }],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-Hant">
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var t=localStorage.getItem('portal-theme');if(t)document.documentElement.dataset.theme=t;if(localStorage.getItem('portal-crt')!=='off')document.body.classList.add('crt')}catch(e){document.body.classList.add('crt')}",
          }}
        />
        {children}
      </body>
    </html>
  );
}

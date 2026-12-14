import type { Metadata } from 'next';
import { baseMetadata } from '@/lib/metadata';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/700.css';
import '@fontsource/jetbrains-mono/800.css';
import '../globals.css';

export const metadata: Metadata = {
  ...baseMetadata,
  description: '我鍾意將腦入面嘅小諗法，慢慢做成真係用得着嘅嘢。Nexa Home 與 EVA Archive。',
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

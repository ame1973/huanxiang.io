import type { Metadata } from 'next';
import { baseMetadata } from '@/lib/metadata';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/700.css';
import '@fontsource/jetbrains-mono/800.css';
import '../globals.css';

export const metadata: Metadata = baseMetadata;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var t=localStorage.getItem('portal-theme');if(t)document.documentElement.dataset.theme=t;if(localStorage.getItem('portal-crt')!=='off')document.body.classList.add('crt')}catch(e){document.body.classList.add('crt')}",
          }}
        />
        {children}
        <script
          type="module"
          src="https://static.cloudflareinsights.com/beacon.min.js"
          data-cf-beacon='{"token": "aacb6e8fa7a6461989084a4eca88b350"}'
        />
      </body>
    </html>
  );
}

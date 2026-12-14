import type { Metadata } from 'next';

export const baseMetadata: Metadata = {
  metadataBase: new URL('https://huanxiang.io'),
  title: 'HuanXiang / Jimmy',
  description: 'I build practical software products and tools. Nexa Home and EVA Archive.',
  openGraph: {
    title: 'HuanXiang / Jimmy',
    description: 'I build practical software products and tools. Nexa Home and EVA Archive.',
    url: 'https://huanxiang.io',
    siteName: 'huanxiang.io',
    type: 'website',
    images: [{ url: 'https://github.com/ame1973.png?size=512' }],
  },
  twitter: { card: 'summary', title: 'HuanXiang / Jimmy' },
  robots: { index: true, follow: true },
};

import type { Metadata } from 'next';

export const baseMetadata: Metadata = {
  metadataBase: new URL('https://huanxiang.io'),
  title: 'HuanXiang / Jimmy',
  description: 'I build self-hosted software and multilingual platforms, engineered for reliability and long-term maintenance. Nexa Home and EVA Archive.',
  openGraph: {
    title: 'HuanXiang / Jimmy',
    description: 'I build self-hosted software and multilingual platforms, engineered for reliability and long-term maintenance. Nexa Home and EVA Archive.',
    url: 'https://huanxiang.io',
    siteName: 'huanxiang.io',
    type: 'website',
    images: [{ url: 'https://huanxiang.io/og.png', width: 1200, height: 630, alt: 'HuanXiang / Jimmy' }],
  },
  twitter: { card: 'summary_large_image', title: 'HuanXiang / Jimmy', images: ['https://huanxiang.io/og.png'] },
  robots: { index: true, follow: true },
};

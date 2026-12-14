import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'HuanXiang / Jimmy',
    short_name: 'huanxiang.io',
    description: 'I build self-hosted software and multilingual platforms, engineered for reliability and long-term maintenance.',
    start_url: '/',
    display: 'standalone',
    background_color: '#070907',
    theme_color: '#070907',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  };
}

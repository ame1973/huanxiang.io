import type { Metadata } from 'next';
import Portal from '@/components/Portal';

export const metadata: Metadata = {
  title: 'HuanXiang / Jimmy',
  description: '專注開發自架軟件與多語言平台，重視可靠性與長期維護。Nexa Home 與 EVA Archive。',
  openGraph: {
    title: 'HuanXiang / Jimmy',
    description: '專注開發自架軟件與多語言平台，重視可靠性與長期維護。Nexa Home 與 EVA Archive。',
    url: 'https://huanxiang.io/zh-Hant/',
    siteName: 'huanxiang.io',
    type: 'website',
    images: [{ url: '/og.png', width: 1200, height: 630, alt: 'HuanXiang / Jimmy' }],
  },
  alternates: {
    canonical: 'https://huanxiang.io/zh-Hant/',
    languages: { en: 'https://huanxiang.io/', 'zh-Hant': 'https://huanxiang.io/zh-Hant/' },
  },
};

export default function Page() {
  return <Portal locale="zh-Hant" />;
}

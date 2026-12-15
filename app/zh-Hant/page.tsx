import type { Metadata } from 'next';
import Portal from '@/components/Portal';

export const metadata: Metadata = {
  title: 'HuanXiang / Jimmy',
  description: '不追風口，只做長久有用的東西。Nexa Home 與 EVA 檔案。',
  openGraph: {
    title: 'HuanXiang / Jimmy',
    description: '不追風口，只做長久有用的東西。Nexa Home 與 EVA 檔案。',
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

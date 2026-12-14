import type { Metadata } from 'next';
import Portal from '@/components/Portal';

export const metadata: Metadata = {
  title: 'HuanXiang / Jimmy',
  description: '我開發實用的軟件產品與工具。Nexa Home 與 EVA Archive。',
  alternates: {
    canonical: 'https://huanxiang.io/zh-Hant/',
    languages: { en: 'https://huanxiang.io/', 'zh-Hant': 'https://huanxiang.io/zh-Hant/' },
  },
};

export default function Page() {
  return <Portal locale="zh-Hant" />;
}

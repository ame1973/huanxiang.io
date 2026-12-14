import type { Metadata } from 'next';
import Portal from '@/components/Portal';

export const metadata: Metadata = {
  alternates: {
    canonical: 'https://huanxiang.io/',
    languages: { en: 'https://huanxiang.io/', 'zh-Hant': 'https://huanxiang.io/zh-Hant/' },
  },
};

export default function Page() {
  return <Portal locale="en" />;
}

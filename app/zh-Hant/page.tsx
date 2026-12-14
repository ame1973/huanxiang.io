import type { Metadata } from 'next';
import Portal from '@/components/Portal';

export const metadata: Metadata = {
  title: 'HuanXiang / Jimmy',
  description: '我鍾意將腦入面嘅小諗法，慢慢做成真係用得着嘅嘢。Nexa Home 與 EVA Archive。',
  alternates: {
    canonical: 'https://huanxiang.io/zh-Hant/',
    languages: { en: 'https://huanxiang.io/', 'zh-Hant': 'https://huanxiang.io/zh-Hant/' },
  },
};

export default function Page() {
  return <Portal locale="zh-Hant" />;
}

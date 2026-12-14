import type { Metadata } from 'next';
import { Account } from '@/components/shop/Account';

export const metadata: Metadata = { title: 'Mon compte', robots: { index: false, follow: false } };

export default function Page() {
  return <Account />;
}

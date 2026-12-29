import './globals.css';
import type { Metadata } from 'next';
export const metadata: Metadata = { title: 'StayScout | Hotel Rate Comparator', description: 'Compare hotel rates from two suppliers.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}

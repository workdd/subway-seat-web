// app/layout.tsx
import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: '지하철 좌석 찾기',
  description: '실시간 지하철 좌석 정보 공유 서비스 - 곧 비는 좌석을 미리 확인하세요',
  keywords: ['지하철', '좌석', '서울', '2호선', '실시간', '빈자리'],
  authors: [{ name: '지하철 좌석 찾기' }],
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: '좌석찾기',
  },
  openGraph: {
    title: '지하철 좌석 찾기',
    description: '실시간 지하철 좌석 정보 공유 서비스',
    type: 'website',
    locale: 'ko_KR',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#2563eb',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <head>
        <link rel="apple-touch-icon" href="/icons/icon-192.png" />
      </head>
      <body className={inter.className}>{children}</body>
    </html>
  );
}

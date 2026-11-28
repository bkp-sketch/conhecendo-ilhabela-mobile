import type { Metadata } from 'next';
import { Inter, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { ErpProvider } from '@/context/ErpContext';
import { AppShell } from '@/components/AppShell';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
});

const mono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  title: 'Conhecendo Ilhabela · Tindo Next ERP Náutico',
  description:
    'ERP completo de gestão turística e operação náutica — Engenharia reversa modernizada do sistema Tindo',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className="dark">
      <body
        className={`${inter.variable} ${jakarta.variable} ${mono.variable} bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 antialiased selection:bg-ocean-500/30`}
      >
        <ErpProvider>
          <AppShell>{children}</AppShell>
        </ErpProvider>
      </body>
    </html>
  );
}

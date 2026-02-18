import type { Metadata } from 'next';
import './globals.css';
import Providers from '@/components/providers';
import { ClientWalletProvider } from "@/components/providers/ClientWalletProvider";
import { AppLayout } from '@/components/common/AppLayout';

export const metadata: Metadata = {
  title: 'Deriverse Trading Analytics',
  description: 'Pro-grade analytics for Deriverse traders on Solana',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased bg-bg-primary text-text-primary">
        <Providers>
          <ClientWalletProvider>
            <AppLayout>
              {children}
            </AppLayout>
          </ClientWalletProvider>
        </Providers>
      </body>
    </html>
  );
}

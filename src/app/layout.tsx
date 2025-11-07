'use client';

import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { cn } from '@/lib/utils';
import { Toaster } from '@/components/ui/toaster';
import { FirebaseClientProvider } from '@/firebase';
import { VehicleProvider } from '@/context/vehicle-context';

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });

// Since we are using a client component, we can't export metadata directly.
// export const metadata: Metadata = {
//   title: 'Rettungsdienst Aurich',
//   description: 'Verwaltung von Einsatzfahrzeugen',
// };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <title>Rettungsdienst Aurich</title>
        <meta name="description" content="Verwaltung von Einsatzfahrzeugen" />
      </head>
      <body
        className={cn(
          'min-h-screen bg-background font-sans antialiased',
          inter.variable
        )}
      >
        <FirebaseClientProvider>
          <VehicleProvider>
            {children}
            <Toaster />
          </VehicleProvider>
        </FirebaseClientProvider>
      </body>
    </html>
  );
}

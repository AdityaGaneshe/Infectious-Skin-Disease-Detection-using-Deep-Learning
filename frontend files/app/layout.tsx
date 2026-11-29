import './globals.css';
import type { Metadata } from 'next';
import { inter, display } from '@/lib/fonts';
import { SiteHeader } from '@/components/site/site-header';
import { SiteFooter } from '@/components/site/site-footer';
import { Toaster } from '@/components/ui/sonner';

export const metadata: Metadata = {
  metadataBase: new URL('https://skinscreen.ai'),
  title: 'SkinScreen AI — Preliminary screening for infectious skin patterns',
  description:
    'SkinScreen AI is a research screening tool that uses a DenseNet121 image classifier to provide a preliminary first look at infectious skin patterns. Not a medical diagnosis.',
  openGraph: {
    title: 'SkinScreen AI',
    description:
      'A clearer first look at infectious skin patterns. AI-assisted preliminary screening for research use.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${display.variable}`}>
      <body className="font-sans antialiased min-h-screen flex flex-col bg-background text-foreground">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:z-[100] focus:top-3 focus:left-3 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground focus:shadow-lg"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <SiteFooter />
        <Toaster position="top-center" richColors closeButton />
      </body>
    </html>
  );
}

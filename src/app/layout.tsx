import type { Metadata } from 'next';
import './globals.css';
import Nav from './Nav';
import { Footer, PageTransition } from './ui';

export const metadata: Metadata = {
  title: 'PathLikeMe',
  description: 'Learn from people who started where you are.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Nav />
        <PageTransition>{children}</PageTransition>
        <Footer />
      </body>
    </html>
  );
}
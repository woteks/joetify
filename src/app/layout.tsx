import type { Metadata } from 'next';
import React from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: 'Emerald Stream — Lossless & AI Music Streaming',
  description:
    'Spotify-inspired dark emerald music, podcast, lossless FLAC, AI DJ, and social Jam streaming web app.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

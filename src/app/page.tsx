import React from 'react';
import { SpotifyAppShell } from '@/components/SpotifyAppShell';
import { PlayerProvider } from '@/state/PlayerContext';

export default function HomePage() {
  return (
    <PlayerProvider>
      <SpotifyAppShell />
    </PlayerProvider>
  );
}

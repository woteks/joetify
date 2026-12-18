'use client';

import React from 'react';
import { CoverArt } from '@/components/CoverArt';
import { DevicesIcon, PauseIcon, PlayIcon } from '@/components/Icons';
import { usePlayer } from '@/state/PlayerContext';

interface MiniPlayerProps {
  onExpand?: () => void;
}

export function MiniPlayer({ onExpand }: MiniPlayerProps) {
  const {
    currentTrack,
    isPlaying,
    positionSec,
    togglePlayPause,
    setActiveScreen,
    setActiveModal,
    activeDevice,
    playbackSettings,
    user,
  } = usePlayer();

  const progressPct = Math.min(100, (positionSec / Math.max(1, currentTrack.durationSec)) * 100);
  const isLossless =
    user.tier === 'Premium Platinum' && playbackSettings.quality === 'lossless-flac-24-44';

  return (
    <div className="mini-player" role="region" aria-label="Mini Player">
      <button
        type="button"
        className="mini-player-main"
        onClick={() => (onExpand ? onExpand() : setActiveScreen('now-playing'))}
      >
        <CoverArt cover={currentTrack.cover} size={36} />
        <div className="mini-player-meta">
          <div className="mini-player-title">
            {currentTrack.title}
            {isLossless && <span className="badge-platinum-inline">FLAC</span>}
          </div>
          <div className="mini-player-sub">
            {currentTrack.artist} • {activeDevice.name.split(' ')[0]}
          </div>
        </div>
      </button>

      <div className="mini-player-actions">
        <button
          type="button"
          className="icon-btn"
          aria-label="Connect to a device"
          onClick={() => setActiveModal('connect-device')}
        >
          <DevicesIcon size={17} />
        </button>
        <button
          type="button"
          className="icon-btn"
          aria-label={isPlaying ? 'Pause' : 'Play'}
          onClick={togglePlayPause}
        >
          {isPlaying ? <PauseIcon size={19} /> : <PlayIcon size={19} />}
        </button>
      </div>

      <div className="mini-player-progress">
        <div className="mini-player-progress-fill" style={{ width: `${progressPct}%` }} />
      </div>
    </div>
  );
}

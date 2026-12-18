'use client';

import React, { useMemo, useState } from 'react';
import { CoverArt } from '@/components/CoverArt';
import {
  CheckCircleIcon,
  ChevronDownIcon,
  DevicesIcon,
  LockIcon,
  MoreDotsIcon,
  PauseIcon,
  PlayIcon,
  ShareIcon,
  ShuffleIcon,
  SkipBackIcon,
  SkipForwardIcon,
  SparklesIcon,
} from '@/components/Icons';
import { usePlayer } from '@/state/PlayerContext';

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem.toString().padStart(2, '0')}`;
}

export function NowPlayingScreen() {
  const {
    currentTrack,
    isPlaying,
    positionSec,
    togglePlayPause,
    seekTo,
    nextTrack,
    prevTrack,
    likedTrackIds,
    toggleLikeTrack,
    playbackContextLabel,
    playbackContextTitle,
    playbackSettings,
    toggleSmartShuffle,
    setActiveScreen,
    setActiveModal,
    user,
    activeDevice,
    aiDjActive,
    aiDjNarration,
    toggleAiDj,
    triggerAiDjNextDrop,
    excludedTrackIds,
    toggleExcludeTrackFromTaste,
    showToast,
  } = usePlayer();

  const [videoMode, setVideoMode] = useState(false);
  const [showQuickMenu, setShowQuickMenu] = useState(false);

  const isLiked = likedTrackIds.includes(currentTrack.id);
  const isExcluded = excludedTrackIds.includes(currentTrack.id);
  const isLossless =
    user.tier === 'Premium Platinum' &&
    playbackSettings.quality === 'lossless-flac-24-44' &&
    currentTrack.isLosslessAvailable;

  const activeLyric = useMemo(() => {
    const lines = currentTrack.lyrics;
    if (!lines.length) return 'Instrumental — Pure 24-bit Studio Signal';
    let current = lines[0].text;
    for (const line of lines) {
      if (positionSec >= line.timeSec) current = line.text;
    }
    return current;
  }, [currentTrack.lyrics, positionSec]);

  const handleToggleVideo = () => {
    if (!currentTrack.hasMusicVideo) {
      showToast('No official music video for this track');
      return;
    }
    if (!currentTrack.musicVideoRegionAllowed) {
      showToast(`Music video blocked in region (${user.region}) — audio continues in FLAC`);
      return;
    }
    if (user.tier === 'Free') {
      showToast('Official Music Videos require Premium or Premium Platinum');
      return;
    }
    setVideoMode((v) => !v);
  };

  return (
    <div className="screen screen-now-playing">
      {/* Top context header matching Screen 1 */}
      <header className="np-header">
        <button
          type="button"
          className="icon-btn"
          aria-label="Collapse player"
          onClick={() => setActiveScreen('playlist-detail')}
        >
          <ChevronDownIcon size={22} />
        </button>

        <div className="np-context">
          <span className="np-context-label">{playbackContextLabel}</span>
          <span className="np-context-title">{playbackContextTitle}</span>
        </div>

        <button
          type="button"
          className="icon-btn"
          aria-label="Track options"
          onClick={() => setShowQuickMenu((s) => !s)}
        >
          <MoreDotsIcon size={20} vertical />
        </button>
      </header>

      {showQuickMenu && (
        <div className="inline-popover-menu">
          <button
            type="button"
            onClick={() => {
              toggleExcludeTrackFromTaste(currentTrack.id);
              setShowQuickMenu(false);
            }}
          >
            {isExcluded ? '✓ Included in Taste Profile' : 'Exclude from Taste Profile'}
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveModal('audio-quality');
              setShowQuickMenu(false);
            }}
          >
            EQ, Lossless & Sleep Timer
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveModal('ai-hub');
              setShowQuickMenu(false);
            }}
          >
            Mix BPM & AI Transition
          </button>
        </div>
      )}

      {/* AI DJ Live Commentary Banner */}
      {aiDjActive && aiDjNarration && (
        <div className="ai-dj-banner">
          <div className="ai-dj-banner-top">
            <span className="pill-emerald">
              <SparklesIcon size={12} /> {aiDjNarration.segmentLabel}
            </span>
            <button
              type="button"
              className="text-link-emerald"
              onClick={() => void triggerAiDjNextDrop('Late Night Synth')}
            >
              Next Drop
            </button>
          </div>
          <p className="ai-dj-script">{aiDjNarration.script}</p>
        </div>
      )}

      {/* Cover Art / Music Video Stage */}
      <div className="np-artwork-wrap">
        {videoMode ? (
          <div className="np-video-stage">
            <div className="np-video-badge">OFFICIAL MUSIC VIDEO • 4K HDR</div>
            <div className="np-video-pulse" />
            <p className="np-video-caption">
              {currentTrack.title} — {currentTrack.artist}
            </p>
            <span className="np-video-sub">
              Synced Audio: {isLossless ? '24-bit/44.1kHz FLAC' : '320 kbps OGG'}
            </span>
          </div>
        ) : (
          <CoverArt cover={currentTrack.cover} size="100%" className="np-cover-square" showBadge />
        )}

        <div className="np-badges-row">
          <button
            type="button"
            className={`chip-mini ${isLossless ? 'is-emerald' : ''}`}
            onClick={() => setActiveModal('audio-quality')}
          >
            {isLossless ? 'Lossless • 24-bit/44.1kHz' : currentTrack.codec}
          </button>

          {playbackSettings.exclusiveMode && (
            <button
              type="button"
              className="chip-mini is-emerald"
              onClick={() => setActiveModal('audio-quality')}
            >
              DAC Exclusive
            </button>
          )}

          {currentTrack.hasMusicVideo && (
            <button
              type="button"
              className={`chip-mini ${videoMode ? 'is-emerald' : ''}`}
              onClick={handleToggleVideo}
            >
              {!currentTrack.musicVideoRegionAllowed && <LockIcon size={11} />}
              {videoMode ? 'Switch to Audio' : 'Switch to Video'}
            </button>
          )}
        </div>
      </div>

      {/* Track Title + Like */}
      <div className="np-title-row">
        <div className="np-title-meta">
          <h2 className="np-track-title">{currentTrack.title}</h2>
          <p className="np-track-artist">
            {currentTrack.artist}
            {isExcluded && <span className="muted-tag"> • Excluded from taste</span>}
          </p>
        </div>

        <button
          type="button"
          className={`icon-btn ${isLiked ? 'text-emerald' : ''}`}
          aria-label="Save to Liked Songs"
          onClick={() => toggleLikeTrack(currentTrack.id)}
        >
          <CheckCircleIcon size={24} filled={isLiked} />
        </button>
      </div>

      {/* Scrubber Bar */}
      <div className="np-scrubber">
        <input
          type="range"
          min={0}
          max={currentTrack.durationSec}
          value={positionSec}
          aria-label="Playback position"
          onChange={(e) => seekTo(Number(e.target.value))}
          className="emerald-range"
        />
        <div className="np-times">
          <span>{formatTime(positionSec)}</span>
          <span>{formatTime(currentTrack.durationSec)}</span>
        </div>
      </div>

      {/* Main Transport Controls matching Screen 1 */}
      <div className="np-controls">
        <button
          type="button"
          className={`icon-btn ${playbackSettings.smartShuffle ? 'text-emerald' : 'text-muted'}`}
          title="Smart Shuffle"
          aria-label="Toggle Smart Shuffle"
          onClick={toggleSmartShuffle}
        >
          <ShuffleIcon size={19} />
        </button>

        <button type="button" className="icon-btn" aria-label="Previous track" onClick={prevTrack}>
          <SkipBackIcon size={26} />
        </button>

        <button
          type="button"
          className="np-play-circle"
          aria-label={isPlaying ? 'Pause' : 'Play'}
          onClick={togglePlayPause}
        >
          {isPlaying ? <PauseIcon size={26} /> : <PlayIcon size={26} />}
        </button>

        <button type="button" className="icon-btn" aria-label="Next track" onClick={nextTrack}>
          <SkipForwardIcon size={26} />
        </button>

        <button
          type="button"
          className={`icon-btn ${aiDjActive ? 'text-emerald' : 'text-muted'}`}
          title="AI DJ Mode"
          aria-label="Toggle AI DJ"
          onClick={toggleAiDj}
        >
          <SparklesIcon size={19} />
        </button>
      </div>

      {/* Bottom Device + Share row */}
      <div className="np-utility-row">
        <button
          type="button"
          className="np-device-pill"
          onClick={() => setActiveModal('connect-device')}
        >
          <DevicesIcon size={16} />
          <span>{activeDevice.name.split(' ')[0]}</span>
        </button>

        <div className="np-utility-right">
          <button
            type="button"
            className="chip-outline-sm"
            onClick={() => setActiveModal('social-hub')}
          >
            Jam
          </button>
          <button
            type="button"
            className="icon-btn"
            aria-label="Share song or lyrics"
            onClick={() => setActiveModal('lyrics-share')}
          >
            <ShareIcon size={18} />
          </button>
        </div>
      </div>

      {/* Emerald Green Bottom Card peeking up matching Screen 1 */}
      <button
        type="button"
        className="np-lyrics-peek"
        onClick={() => setActiveModal('lyrics-share')}
      >
        <div className="np-lyrics-peek-head">
          <span>Lyrics • Synced</span>
          <span>Tap to share snippet ↗</span>
        </div>
        <p className="np-lyrics-peek-line">{activeLyric}</p>
      </button>
    </div>
  );
}

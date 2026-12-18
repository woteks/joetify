'use client';

import React from 'react';
import { CoverArt } from '@/components/CoverArt';
import {
  DevicesIcon,
  PauseIcon,
  PlayIcon,
  SkipBackIcon,
  SkipForwardIcon,
  SlidersIcon,
  SparklesIcon,
  UsersIcon,
} from '@/components/Icons';
import { AiHubModal } from '@/modals/AiHubModal';
import { AudioQualityModal } from '@/modals/AudioQualityModal';
import { ConnectDeviceModal } from '@/modals/ConnectDeviceModal';
import { CreateMenuModal } from '@/modals/CreateMenuModal';
import { EcosystemModal } from '@/modals/EcosystemModal';
import { LyricsShareModal } from '@/modals/LyricsShareModal';
import { SocialHubModal } from '@/modals/SocialHubModal';
import { WrappedModal } from '@/modals/WrappedModal';
import { BrowseAllScreen } from '@/screens/BrowseAllScreen';
import { LibraryScreen } from '@/screens/LibraryScreen';
import { NowPlayingScreen } from '@/screens/NowPlayingScreen';
import { PlaylistDetailScreen } from '@/screens/PlaylistDetailScreen';
import { PodcastDetailScreen } from '@/screens/PodcastDetailScreen';
import { SearchResultsScreen } from '@/screens/SearchResultsScreen';
import { usePlayer } from '@/state/PlayerContext';
import type { ScreenId } from '@/types/music';

const SCREEN_LABELS: { id: ScreenId; num: string; label: string }[] = [
  { id: 'now-playing', num: '1', label: 'Now Playing' },
  { id: 'playlist-detail', num: '2', label: 'Playlist' },
  { id: 'podcast-detail', num: '3', label: 'Podcast' },
  { id: 'library', num: '4', label: 'Library' },
  { id: 'search-results', num: '5', label: 'Search' },
  { id: 'browse-all', num: '6', label: 'Browse All' },
];

function renderScreenById(screen: ScreenId) {
  switch (screen) {
    case 'now-playing':
      return <NowPlayingScreen />;
    case 'playlist-detail':
      return <PlaylistDetailScreen />;
    case 'podcast-detail':
      return <PodcastDetailScreen />;
    case 'library':
      return <LibraryScreen />;
    case 'search-results':
      return <SearchResultsScreen />;
    case 'browse-all':
      return <BrowseAllScreen />;
  }
}

export function SpotifyAppShell() {
  const {
    user,
    activeScreen,
    setActiveScreen,
    activeModal,
    setActiveModal,
    viewMode,
    setViewMode,
    toastMessage,
    playlists,
    openPlaylist,
    currentTrack,
    isPlaying,
    positionSec,
    togglePlayPause,
    prevTrack,
    nextTrack,
    seekTo,
    playbackSettings,
    activeDevice,
    friendActivity,
    togglePrivateSession,
    aiDjActive,
    toggleAiDj,
  } = usePlayer();

  const isLossless =
    user.tier === 'Premium Platinum' && playbackSettings.quality === 'lossless-flac-24-44';

  return (
    <div className="app-root">
      {/* Top Bar (Desktop & Quick Controls) */}
      <header className="top-toolbar">
        <div className="brand-group">
          <span className="brand-dot" />
          <span className="brand-title">Emerald Stream</span>
          <span className="badge-platinum">{user.tier}</span>
          {playbackSettings.exclusiveMode && (
            <span className="badge-dac-live">● DAC EXCLUSIVE: {playbackSettings.selectedDacName}</span>
          )}
        </div>

        <div className="toolbar-actions">
          <div className="view-toggle-group" role="group" aria-label="Layout Mode">
            <button
              type="button"
              className={`view-toggle-btn ${viewMode === 'responsive' ? 'is-active' : ''}`}
              onClick={() => setViewMode('responsive')}
            >
              App View
            </button>
            <button
              type="button"
              className={`view-toggle-btn ${viewMode === 'showcase-6' ? 'is-active' : ''}`}
              onClick={() => setViewMode('showcase-6')}
            >
              6-Screen Reference
            </button>
          </div>

          <button type="button" className="toolbar-chip" onClick={() => setActiveModal('audio-quality')}>
            <SlidersIcon size={14} /> EQ / Lossless
          </button>
          <button type="button" className="toolbar-chip" onClick={() => setActiveModal('ai-hub')}>
            <SparklesIcon size={14} /> AI DJ
          </button>
          <button type="button" className="toolbar-chip" onClick={() => setActiveModal('social-hub')}>
            <UsersIcon size={14} /> Jam & DM
          </button>
          <button type="button" className="toolbar-chip" onClick={() => setActiveModal('wrapped')}>
            2026 Wrapped
          </button>
          <button type="button" className="toolbar-chip" onClick={() => setActiveModal('ecosystem')}>
            Events & Apps
          </button>
        </div>
      </header>

      {/* Mobile Screen Switcher Strip */}
      <div className="screen-strip" aria-label="6 Screen Switcher">
        {SCREEN_LABELS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`screen-strip-pill ${activeScreen === item.id ? 'is-active' : ''}`}
            onClick={() => setActiveScreen(item.id)}
          >
            <span>{item.num}.</span> {item.label}
          </button>
        ))}
      </div>

      {/* Main Content Area */}
      {viewMode === 'showcase-6' ? (
        <main className="showcase-grid" aria-label="6-Screen Reference Gallery">
          {SCREEN_LABELS.map((item) => (
            <section key={item.id} className="showcase-col">
              <div className="showcase-label">
                <span>
                  {item.num}. {item.label}
                </span>
                <button
                  type="button"
                  className="text-link-emerald"
                  onClick={() => {
                    setActiveScreen(item.id);
                    setViewMode('responsive');
                  }}
                >
                  Focus ↗
                </button>
              </div>
              <div className="phone-bezel">{renderScreenById(item.id)}</div>
            </section>
          ))}
        </main>
      ) : (
        <main className="desktop-workspace">
          {/* Left Library & Navigation Rail (Desktop >= 960px) */}
          <aside className="left-rail">
            <div className="rail-section">
              <div className="rail-title">6 Reference Screens</div>
              {SCREEN_LABELS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`rail-nav-btn ${activeScreen === item.id ? 'is-active' : ''}`}
                  onClick={() => setActiveScreen(item.id)}
                >
                  <span className="rail-num">{item.num}</span>
                  <span>{item.label}</span>
                </button>
              ))}
            </div>

            <div className="rail-section">
              <div className="rail-title">Playlists & Curations</div>
              <div className="rail-list">
                {playlists.map((pl) => (
                  <button
                    key={pl.id}
                    type="button"
                    className="rail-pl-btn"
                    onClick={() => openPlaylist(pl.id)}
                  >
                    <CoverArt cover={pl.cover} size={32} />
                    <div className="rail-pl-meta">
                      <div className="rail-pl-title">{pl.title}</div>
                      <div className="rail-pl-sub">{pl.subtitle}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* Center Mobile-First Green-Framed Stage */}
          <section className="center-stage">
            <div className="phone-bezel phone-bezel-main">{renderScreenById(activeScreen)}</div>
          </section>

          {/* Right Companion Panel: Exclusive DAC, Friend Activity & AI DJ (Desktop >= 1180px) */}
          <aside className="right-panel">
            <div className="companion-card">
              <div className="companion-head">
                <span>Companion Audio Status</span>
                <span className="badge-platinum">{isLossless ? '24-BIT FLAC' : 'STANDARD'}</span>
              </div>
              <p className="companion-sub">Output: {activeDevice.name}</p>
              <div className="companion-actions">
                <button type="button" className="btn-outline-sm" onClick={() => setActiveModal('audio-quality')}>
                  EQ & DAC Mode
                </button>
                <button type="button" className="btn-outline-sm" onClick={() => setActiveModal('connect-device')}>
                  Switch Device
                </button>
              </div>
            </div>

            <div className="companion-card">
              <div className="companion-head">
                <span>AI DJ & Live Mix</span>
                <button type="button" className="text-link-emerald" onClick={toggleAiDj}>
                  {aiDjActive ? 'Active' : 'Activate'}
                </button>
              </div>
              <p className="companion-sub">
                {currentTrack.mix.bpm} BPM • {currentTrack.mix.musicalKey} • {currentTrack.mix.transitionType}
              </p>
              <button type="button" className="btn-emerald-sm" onClick={() => setActiveModal('ai-hub')}>
                Open AI & Mix Studio
              </button>
            </div>

            <div className="companion-card">
              <div className="companion-head">
                <span>Friend Activity</span>
                <button type="button" className="text-link-emerald" onClick={togglePrivateSession}>
                  {playbackSettings.privateSession ? 'Private ON' : 'Public'}
                </button>
              </div>
              <div className="friend-list-compact">
                {friendActivity.map((f) => (
                  <div key={f.id} className="friend-row">
                    <span className="avatar-xs">{f.initials}</span>
                    <div className="friend-meta">
                      <div className="option-title">{f.name}</div>
                      <div className="option-desc">
                        {f.trackTitle} • {f.artist}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <button type="button" className="btn-outline-sm" onClick={() => setActiveModal('social-hub')}>
                Open Jam, Blend & DMs
              </button>
            </div>
          </aside>
        </main>
      )}

      {/* Persistent Desktop Player Bar (>= 960px) */}
      <footer className="desktop-player-bar">
        <div className="dp-left">
          <CoverArt cover={currentTrack.cover} size={46} />
          <div>
            <div className="dp-title">
              {currentTrack.title}
              {isLossless && <span className="badge-platinum-inline">24-BIT FLAC</span>}
            </div>
            <div className="dp-sub">{currentTrack.artist}</div>
          </div>
        </div>

        <div className="dp-center">
          <div className="dp-buttons">
            <button type="button" className="icon-btn" onClick={prevTrack} aria-label="Previous">
              <SkipBackIcon size={18} />
            </button>
            <button type="button" className="dp-play-btn" onClick={togglePlayPause} aria-label="Play or Pause">
              {isPlaying ? <PauseIcon size={18} /> : <PlayIcon size={18} />}
            </button>
            <button type="button" className="icon-btn" onClick={nextTrack} aria-label="Next">
              <SkipForwardIcon size={18} />
            </button>
          </div>
          <input
            type="range"
            min={0}
            max={currentTrack.durationSec}
            value={positionSec}
            onChange={(e) => seekTo(Number(e.target.value))}
            className="emerald-range"
            aria-label="Desktop scrubber"
          />
        </div>

        <div className="dp-right">
          <button type="button" className="icon-btn" onClick={() => setActiveModal('lyrics-share')} title="Lyrics">
            Lyrics
          </button>
          <button type="button" className="icon-btn" onClick={() => setActiveModal('audio-quality')} title="EQ & Lossless">
            <SlidersIcon size={17} />
          </button>
          <button type="button" className="icon-btn" onClick={() => setActiveModal('connect-device')} title="Devices">
            <DevicesIcon size={17} />
          </button>
        </div>
      </footer>

      {/* Active Modals */}
      {activeModal === 'lyrics-share' && <LyricsShareModal />}
      {activeModal === 'audio-quality' && <AudioQualityModal />}
      {activeModal === 'connect-device' && <ConnectDeviceModal />}
      {activeModal === 'ai-hub' && <AiHubModal />}
      {activeModal === 'social-hub' && <SocialHubModal />}
      {activeModal === 'wrapped' && <WrappedModal />}
      {activeModal === 'ecosystem' && <EcosystemModal />}
      {activeModal === 'create-menu' && <CreateMenuModal />}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="toast-emerald" role="status" aria-live="polite">
          {toastMessage}
        </div>
      )}
    </div>
  );
}

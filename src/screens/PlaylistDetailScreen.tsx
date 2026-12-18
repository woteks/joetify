'use client';

import React, { useMemo } from 'react';
import { BottomNav } from '@/components/BottomNav';
import { CoverArt } from '@/components/CoverArt';
import {
  CheckCircleIcon,
  ChevronLeftIcon,
  DownloadIcon,
  MoreDotsIcon,
  PauseIcon,
  PlayIcon,
  ShuffleIcon,
} from '@/components/Icons';
import { MiniPlayer } from '@/components/MiniPlayer';
import { usePlayer } from '@/state/PlayerContext';

export function PlaylistDetailScreen() {
  const {
    playlists,
    selectedPlaylistId,
    setSelectedPlaylistId,
    tracks,
    currentTrack,
    isPlaying,
    playTrack,
    togglePlayPause,
    toggleSavePlaylist,
    playbackSettings,
    toggleSmartShuffle,
    queueOfflineDownload,
    excludedPlaylistIds,
    toggleExcludePlaylistFromTaste,
    setActiveScreen,
    setActiveModal,
    user,
  } = usePlayer();

  const playlist = useMemo(
    () => playlists.find((p) => p.id === selectedPlaylistId) ?? playlists[0],
    [playlists, selectedPlaylistId]
  );

  const playlistTracks = useMemo(
    () =>
      playlist.trackIds
        .map((id) => tracks.find((t) => t.id === id))
        .filter((t): t is NonNullable<typeof t> => Boolean(t)),
    [playlist.trackIds, tracks]
  );

  const isExcluded = excludedPlaylistIds.includes(playlist.id);
  const isPlaylistPlaying = isPlaying && playlist.trackIds.includes(currentTrack.id);

  const handleMainPlay = () => {
    if (isPlaylistPlaying) {
      togglePlayPause();
    } else if (playlistTracks[0]) {
      playTrack(playlistTracks[0].id, playlist.title);
    }
  };

  return (
    <div className="screen screen-with-nav screen-playlist">
      <div className="screen-scroll">
        {/* Dark-Emerald Gradient Header matching Screen 2 */}
        <div className="pl-hero">
          <div className="pl-topbar">
            <button
              type="button"
              className="icon-btn"
              aria-label="Back to library"
              onClick={() => setActiveScreen('library')}
            >
              <ChevronLeftIcon size={24} />
            </button>

            <select
              aria-label="Switch playlist or automated mix"
              className="pl-switcher-select"
              value={playlist.id}
              onChange={(e) => setSelectedPlaylistId(e.target.value)}
            >
              {playlists.map((pl) => (
                <option key={pl.id} value={pl.id}>
                  {pl.title}
                </option>
              ))}
            </select>
          </div>

          <div className="pl-cover-center">
            <CoverArt cover={playlist.cover} size={156} showBadge />
          </div>

          <h1 className="pl-title">{playlist.title}</h1>

          <div className="pl-owner-row">
            <span className="avatar-xs">{playlist.ownerInitials}</span>
            <span>{playlist.ownerName}</span>
          </div>

          <p className="pl-meta">
            {playlist.kind === 'album' ? 'Album' : playlist.kind === 'curated' ? 'Made for you' : 'Playlist'} •{' '}
            {playlist.year} • {playlistTracks.length} songs
            {playlist.daylistMoodWindow ? ` • ${playlist.daylistMoodWindow}` : ''}
          </p>

          {playlist.isCollaborative && playlist.contributors.length > 0 && (
            <div className="pl-collab-strip">
              <div className="collab-avatars">
                {playlist.contributors.map((c) => (
                  <span key={c.id} className="avatar-xs" title={`${c.name} (${c.addedCount} tracks)`}>
                    {c.initials}
                  </span>
                ))}
              </div>
              <span>
                {playlist.contributors.length} editors •{' '}
                <button
                  type="button"
                  className="text-link-emerald"
                  onClick={() => setActiveModal('social-hub')}
                >
                  History & Jam
                </button>
              </span>
            </div>
          )}

          {/* Action Row matching Screen 2 */}
          <div className="pl-actions-row">
            <div className="pl-actions-left">
              <button
                type="button"
                className="mini-preview-box"
                onClick={() => setActiveModal('ai-hub')}
                title="Mix & Transition Editor"
              >
                <CoverArt cover={playlist.cover} size={28} />
              </button>

              <button
                type="button"
                className={`icon-btn ${playlist.isSaved ? 'text-emerald' : ''}`}
                aria-label="Save playlist"
                onClick={() => toggleSavePlaylist(playlist.id)}
              >
                <CheckCircleIcon size={22} filled={playlist.isSaved} />
              </button>

              <button
                type="button"
                className="icon-btn"
                aria-label="Download offline"
                onClick={() => queueOfflineDownload(playlist.title, playlist.kind === 'album' ? 'album' : 'playlist')}
              >
                <DownloadIcon size={22} />
              </button>

              <button
                type="button"
                className={`icon-btn ${isExcluded ? 'text-emerald' : ''}`}
                aria-label="Exclude playlist from taste profile"
                title={isExcluded ? 'Included back in Taste Profile' : 'Exclude from Taste Profile'}
                onClick={() => toggleExcludePlaylistFromTaste(playlist.id)}
              >
                <MoreDotsIcon size={20} />
              </button>
            </div>

            <div className="pl-actions-right">
              <button
                type="button"
                className={`icon-btn ${playbackSettings.smartShuffle ? 'text-emerald' : ''}`}
                aria-label="Smart Shuffle"
                onClick={toggleSmartShuffle}
              >
                <ShuffleIcon size={20} />
              </button>

              <button
                type="button"
                className="play-circle-lg"
                aria-label={isPlaylistPlaying ? 'Pause playlist' : 'Play playlist'}
                onClick={handleMainPlay}
              >
                {isPlaylistPlaying ? <PauseIcon size={22} /> : <PlayIcon size={22} />}
              </button>
            </div>
          </div>

          {isExcluded && (
            <div className="taste-excluded-pill">
              Excluded from your Taste Profile — won&apos;t influence Discover Weekly or Wrapped
            </div>
          )}
        </div>

        {/* Track List matching Screen 2 */}
        <div className="pl-track-list">
          {playlistTracks.map((track) => {
            const active = currentTrack.id === track.id;
            return (
              <div
                key={track.id}
                className={`track-row ${active ? 'is-active' : ''}`}
              >
                <button
                  type="button"
                  className="track-row-main"
                  onClick={() => playTrack(track.id, playlist.title)}
                >
                  <CoverArt cover={track.cover} size={42} />
                  <div className="track-row-meta">
                    <div className="track-row-title">
                      {track.title}
                      {user.tier === 'Premium Platinum' && track.isLosslessAvailable && (
                        <span className="badge-flac-micro">FLAC</span>
                      )}
                    </div>
                    <div className="track-row-sub">
                      {track.explicit && <span className="explicit-e">E</span>}
                      <span>
                        {track.artist} • {track.mix.bpm} BPM
                      </span>
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Track mix & options"
                  onClick={() => setActiveModal('ai-hub')}
                >
                  <MoreDotsIcon size={18} />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <MiniPlayer onExpand={() => setActiveScreen('now-playing')} />
      <BottomNav activeScreen="playlist-detail" onNavigate={setActiveScreen} onOpenModal={setActiveModal} />
    </div>
  );
}

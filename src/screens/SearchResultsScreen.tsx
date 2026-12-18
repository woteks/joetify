'use client';

import React, { useMemo, useState } from 'react';
import { BottomNav } from '@/components/BottomNav';
import { CoverArt } from '@/components/CoverArt';
import { PlayIcon, SearchIcon, VerifiedBadgeIcon, XIcon } from '@/components/Icons';
import { usePlayer } from '@/state/PlayerContext';

type SearchFilterTab = 'Artists' | 'Playlist' | 'Songs' | 'Albums' | 'Profile';

export function SearchResultsScreen() {
  const {
    searchQuery,
    setSearchQuery,
    artists,
    toggleFollowArtist,
    playlists,
    tracks,
    playTrack,
    openPlaylist,
    user,
    setActiveScreen,
    setActiveModal,
  } = usePlayer();

  const [activeTab, setActiveTab] = useState<SearchFilterTab>('Artists');

  const q = searchQuery.trim().toLowerCase();

  const matchedArtists = useMemo(
    () =>
      artists.filter(
        (a) => !q || a.name.toLowerCase().includes(q) || a.genres.some((g) => g.toLowerCase().includes(q))
      ),
    [artists, q]
  );

  const matchedPlaylists = useMemo(
    () =>
      playlists.filter(
        (p) => !q || p.title.toLowerCase().includes(q) || p.subtitle.toLowerCase().includes(q) || p.ownerName.toLowerCase().includes(q)
      ),
    [playlists, q]
  );

  const matchedTracks = useMemo(
    () =>
      tracks.filter(
        (t) =>
          !q ||
          t.title.toLowerCase().includes(q) ||
          t.artist.toLowerCase().includes(q) ||
          t.album.toLowerCase().includes(q)
      ),
    [tracks, q]
  );

  const topArtist = matchedArtists[0] ?? artists[0];
  const topAlbum = playlists.find((p) => p.kind === 'album') ?? playlists[0];

  return (
    <div className="screen screen-with-nav screen-search-results">
      <div className="screen-scroll">
        {/* Search Input + Clear + Cancel matching Screen 5 */}
        <header className="sr-header">
          <div className="sr-input-wrap">
            <SearchIcon size={16} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search artists, songs, podcasts..."
              aria-label="Search catalog"
              className="sr-input"
            />
            {searchQuery && (
              <button
                type="button"
                className="icon-btn"
                aria-label="Clear search"
                onClick={() => setSearchQuery('')}
              >
                <XIcon size={15} />
              </button>
            )}
          </div>

          <button
            type="button"
            className="sr-cancel-btn"
            onClick={() => setActiveScreen('browse-all')}
          >
            Cancel
          </button>
        </header>

        {/* Horizontal Filter Tabs: Artists / Playlist / Songs / Albums / Profile */}
        <div className="sr-tabs-row">
          {(['Artists', 'Playlist', 'Songs', 'Albums', 'Profile'] as SearchFilterTab[]).map((tab) => (
            <button
              key={tab}
              type="button"
              className={`filter-chip ${activeTab === tab ? 'is-active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Profile Tab view */}
        {activeTab === 'Profile' ? (
          <div className="sr-profile-card">
            <div className="avatar-circle-lg">{user.initials}</div>
            <div>
              <div className="sr-artist-name">
                {user.name} <VerifiedBadgeIcon size={14} />
              </div>
              <div className="sr-sub">
                {user.handle} • {user.tier}
              </div>
            </div>
            <button
              type="button"
              className="pill-btn is-active-outline"
              onClick={() => setActiveModal('social-hub')}
            >
              Friends & Blend
            </button>
          </div>
        ) : (
          <>
            {/* Verified Artist Row matching Screen 5 */}
            {(activeTab === 'Artists' || activeTab === 'Songs') && topArtist && (
              <div className="sr-verified-row">
                <div className="sr-verified-left">
                  <CoverArt cover={topArtist.cover} size={48} shape="circle" />
                  <div>
                    <div className="sr-artist-name">
                      {topArtist.name} <VerifiedBadgeIcon size={14} />
                    </div>
                    <div className="sr-sub">{topArtist.monthlyListeners}</div>
                  </div>
                </div>

                <button
                  type="button"
                  className={`pill-btn ${topArtist.isFollowing ? 'is-active-outline' : ''}`}
                  onClick={() => toggleFollowArtist(topArtist.id)}
                >
                  {topArtist.isFollowing ? 'Following' : 'Follow'}
                </button>
              </div>
            )}

            {/* Featured Release Row matching Screen 5 */}
            {(activeTab === 'Artists' || activeTab === 'Albums') && topAlbum && (
              <div className="sr-album-row">
                <button
                  type="button"
                  className="sr-album-left"
                  onClick={() => openPlaylist(topAlbum.id)}
                >
                  <CoverArt cover={topAlbum.cover} size={46} />
                  <div>
                    <div className="sr-album-title">{topAlbum.title}</div>
                    <div className="sr-sub">Album • {topAlbum.ownerName}</div>
                  </div>
                </button>

                <button
                  type="button"
                  className="circle-play-sm"
                  aria-label="Play album"
                  onClick={() => {
                    if (topAlbum.trackIds[0]) playTrack(topAlbum.trackIds[0], topAlbum.title);
                  }}
                >
                  <PlayIcon size={15} />
                </button>
              </div>
            )}

            {/* 3-Card Horizontal Recommendations Grid matching Screen 5 */}
            {(activeTab === 'Artists' || activeTab === 'Playlist' || activeTab === 'Albums') && (
              <section className="sr-featured-shelf">
                <h2 className="sr-shelf-title">
                  {activeTab === 'Playlist' ? 'Matching Playlists' : `Featuring ${topArtist?.name ?? 'Top Picks'}`}
                </h2>
                <div className="sr-three-grid">
                  {(matchedPlaylists.length ? matchedPlaylists : playlists).slice(0, 3).map((pl) => (
                    <button
                      key={pl.id}
                      type="button"
                      className="sr-three-card"
                      onClick={() => openPlaylist(pl.id)}
                    >
                      <CoverArt cover={pl.cover} size="100%" className="sr-three-cover" />
                      <span className="sr-three-label">{pl.title}</span>
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* Track Results List matching Screen 5 */}
            <section className="sr-tracks-list">
              {(matchedTracks.length ? matchedTracks : tracks).map((track) => (
                <div key={track.id} className="sr-track-item">
                  <button
                    type="button"
                    className="sr-track-main"
                    onClick={() => {
                      playTrack(track.id, 'Search Results');
                      setActiveScreen('now-playing');
                    }}
                  >
                    <CoverArt cover={track.cover} size={42} />
                    <div>
                      <div className="track-row-title">{track.title}</div>
                      <div className="sr-sub">
                        {track.artist} • {track.codec}
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    className="circle-play-sm"
                    aria-label={`Play ${track.title}`}
                    onClick={() => playTrack(track.id, 'Search Results')}
                  >
                    <PlayIcon size={14} />
                  </button>
                </div>
              ))}
            </section>
          </>
        )}
      </div>

      <BottomNav activeScreen="search-results" onNavigate={setActiveScreen} onOpenModal={setActiveModal} />
    </div>
  );
}

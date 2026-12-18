'use client';

import React, { useMemo, useState } from 'react';
import { BottomNav } from '@/components/BottomNav';
import { CoverArt } from '@/components/CoverArt';
import { MoreDotsIcon, SparklesIcon } from '@/components/Icons';
import { LIBRARY_QUICK_ITEMS } from '@/data/mockCatalog';
import { usePlayer } from '@/state/PlayerContext';

type LibraryFilter = 'All' | 'Music' | 'Podcasts' | 'Audiobooks';

export function LibraryScreen() {
  const {
    user,
    playlists,
    podcastShow,
    audiobooks,
    openPlaylist,
    setActiveScreen,
    setActiveModal,
    showToast,
  } = usePlayer();

  const [filter, setFilter] = useState<LibraryFilter>('All');

  const filteredItems = useMemo(() => {
    if (filter === 'All') return LIBRARY_QUICK_ITEMS;
    return LIBRARY_QUICK_ITEMS.filter((item) => item.category === filter);
  }, [filter]);

  const curatedReleases = useMemo(
    () => playlists.filter((p) => p.kind === 'curated' || p.kind === 'album'),
    [playlists]
  );

  return (
    <div className="screen screen-with-nav screen-library">
      <div className="screen-scroll">
        {/* Top Avatar + Filter Chips matching Screen 4 */}
        <header className="lib-header">
          <button
            type="button"
            className="avatar-circle-lg"
            title="Account, Tier & Wrapped"
            onClick={() => setActiveModal('wrapped')}
          >
            {user.initials}
          </button>

          <div className="lib-chips-scroll">
            {(['All', 'Music', 'Podcasts', 'Audiobooks'] as LibraryFilter[]).map((chip) => (
              <button
                key={chip}
                type="button"
                className={`filter-chip ${filter === chip ? 'is-active' : ''}`}
                onClick={() => setFilter(chip)}
              >
                {chip}
              </button>
            ))}
          </div>
        </header>

        {/* 2-Column Quick Access Grid matching Screen 4 (square + circular items) */}
        <section className="lib-quick-grid">
          {filteredItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className="lib-quick-tile"
              onClick={() => {
                if (item.targetPlaylistId) {
                  openPlaylist(item.targetPlaylistId);
                } else if (item.category === 'Audiobooks') {
                  setActiveModal('ecosystem');
                } else {
                  setActiveScreen(item.targetScreen);
                }
              }}
            >
              <CoverArt cover={item.cover} size={46} shape={item.shape} />
              <div className="lib-quick-text">
                <div className="lib-quick-title">{item.title}</div>
                <div className="lib-quick-sub">{item.subtitle}</div>
              </div>
            </button>
          ))}
        </section>

        {/* Picked for you Section matching Screen 4 */}
        <section className="lib-section">
          <div className="section-head">
            <h2>Picked for you</h2>
            <button
              type="button"
              className="text-link-emerald"
              onClick={() => setActiveModal('ai-hub')}
            >
              <SparklesIcon size={13} /> AI DJ & Mixes
            </button>
          </div>

          <div
            className="picked-card"
            role="button"
            tabIndex={0}
            onClick={() => setActiveScreen('podcast-detail')}
            onKeyDown={(e) => {
              if (e.key === 'Enter') setActiveScreen('podcast-detail');
            }}
          >
            <CoverArt cover={podcastShow.cover} size={104} />
            <div className="picked-card-body">
              <div className="picked-card-top">
                <span className="picked-tag">Podcast • Video</span>
                <MoreDotsIcon size={16} />
              </div>
              <h3 className="picked-title">{podcastShow.title}</h3>
              <p className="picked-desc">{podcastShow.about}</p>
            </div>
          </div>
        </section>

        {/* New releases for you + Automated Curations / Audiobooks */}
        <section className="lib-section">
          <div className="section-head">
            <h2>New releases for you</h2>
            <button
              type="button"
              className="text-link-emerald"
              onClick={() => setActiveModal('ecosystem')}
            >
              Events & Books
            </button>
          </div>

          <div className="h-scroll-cards">
            {filter === 'Audiobooks'
              ? audiobooks.map((book) => (
                  <button
                    key={book.id}
                    type="button"
                    className="release-card"
                    onClick={() => {
                      if (book.requiresPlatinumOrTopUp && user.tier !== 'Premium Platinum') {
                        showToast('This audiobook requires Premium Platinum or Top-Up');
                      } else {
                        setActiveModal('ecosystem');
                      }
                    }}
                  >
                    <CoverArt cover={book.cover} size={118} />
                    <div className="release-title">{book.title}</div>
                    <div className="release-sub">{book.author} • {book.durationLabel}</div>
                  </button>
                ))
              : curatedReleases.map((pl) => (
                  <button
                    key={pl.id}
                    type="button"
                    className="release-card"
                    onClick={() => openPlaylist(pl.id)}
                  >
                    <CoverArt cover={pl.cover} size={118} />
                    <div className="release-title">{pl.title}</div>
                    <div className="release-sub">{pl.subtitle}</div>
                  </button>
                ))}
          </div>
        </section>
      </div>

      <BottomNav activeScreen="library" onNavigate={setActiveScreen} onOpenModal={setActiveModal} />
    </div>
  );
}

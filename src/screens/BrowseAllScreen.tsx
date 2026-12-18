'use client';

import React from 'react';
import { BottomNav } from '@/components/BottomNav';
import { SearchIcon } from '@/components/Icons';
import { BROWSE_CATEGORIES } from '@/data/mockCatalog';
import { usePlayer } from '@/state/PlayerContext';

export function BrowseAllScreen() {
  const { setSearchQuery, setActiveScreen, setActiveModal } = usePlayer();

  const openCategory = (tag: string) => {
    setSearchQuery(tag === 'Made For You' || tag === 'New Releases' ? '' : tag);
    if (tag === 'Podcasts') {
      setActiveScreen('podcast-detail');
      return;
    }
    setActiveScreen('search-results');
  };

  return (
    <div className="screen screen-with-nav screen-browse">
      <div className="screen-scroll">
        {/* High-contrast White Search Bar matching Screen 6 */}
        <div className="browse-search-wrap">
          <button
            type="button"
            className="browse-white-search"
            onClick={() => {
              setSearchQuery('');
              setActiveScreen('search-results');
            }}
          >
            <SearchIcon size={18} />
            <span>What do you want to listen to?</span>
          </button>
        </div>

        <div className="browse-heading-row">
          <h1 className="browse-heading">Browse all</h1>
          <button
            type="button"
            className="text-link-emerald"
            onClick={() => setActiveModal('ai-hub')}
          >
            Talk to AI
          </button>
        </div>

        {/* 2-Column Green/Teal/Sage Category Tiles matching Screen 6 */}
        <div className="browse-grid">
          {BROWSE_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className="browse-tile"
              style={{
                background: cat.gradient,
                borderColor: cat.accentBorder,
              }}
              onClick={() => openCategory(cat.filterTag)}
            >
              <span className="browse-tile-title">{cat.name}</span>
            </button>
          ))}
        </div>
      </div>

      <BottomNav activeScreen="browse-all" onNavigate={setActiveScreen} onOpenModal={setActiveModal} />
    </div>
  );
}

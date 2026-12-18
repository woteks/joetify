'use client';

import React from 'react';
import { HomeIcon, LibraryIcon, PlusIcon, SearchIcon } from '@/components/Icons';
import type { ModalId, ScreenId } from '@/types/music';

interface BottomNavProps {
  activeScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
  onOpenModal: (modal: ModalId) => void;
}

export function BottomNav({ activeScreen, onNavigate, onOpenModal }: BottomNavProps) {
  const isHome = activeScreen === 'now-playing' || activeScreen === 'podcast-detail';
  const isSearch = activeScreen === 'browse-all' || activeScreen === 'search-results';
  const isLibrary = activeScreen === 'library' || activeScreen === 'playlist-detail';

  return (
    <nav className="bottom-nav" aria-label="Primary Navigation">
      <button
        type="button"
        className={`bottom-nav-item ${isHome ? 'is-active' : ''}`}
        onClick={() => onNavigate('now-playing')}
      >
        <HomeIcon size={20} filled={isHome} />
        <span>Home</span>
      </button>

      <button
        type="button"
        className={`bottom-nav-item ${isSearch ? 'is-active' : ''}`}
        onClick={() => onNavigate(activeScreen === 'browse-all' ? 'search-results' : 'browse-all')}
      >
        <SearchIcon size={20} />
        <span>Search</span>
      </button>

      <button
        type="button"
        className={`bottom-nav-item ${isLibrary ? 'is-active' : ''}`}
        onClick={() => onNavigate('library')}
      >
        <LibraryIcon size={20} />
        <span>Your Library</span>
      </button>

      <button
        type="button"
        className="bottom-nav-item"
        onClick={() => onOpenModal('create-menu')}
      >
        <PlusIcon size={21} />
        <span>Create</span>
      </button>
    </nav>
  );
}

'use client';

import React from 'react';
import { SlidersIcon, SparklesIcon, UsersIcon, XIcon } from '@/components/Icons';
import { usePlayer } from '@/state/PlayerContext';

export function CreateMenuModal() {
  const { setActiveModal, openPlaylist, playlists } = usePlayer();

  const collabPlaylist = playlists.find((p) => p.isCollaborative) ?? playlists[0];

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Create Menu">
      <div className="modal-sheet modal-create">
        <div className="modal-head">
          <div>
            <h3>Create & Launch</h3>
            <p className="modal-sub">AI Playlists, Jam, Blend, EQ & Ecosystem</p>
          </div>
          <button type="button" className="icon-btn" onClick={() => setActiveModal(null)}>
            <XIcon size={20} />
          </button>
        </div>

        <div className="create-menu-grid">
          <button type="button" className="option-card" onClick={() => setActiveModal('ai-hub')}>
            <div>
              <div className="option-title">
                <SparklesIcon size={15} /> AI Playlist (&quot;Talk to&quot;) & AI DJ
              </div>
              <div className="option-desc">Generate playlist from voice/text prompt & edit BPM</div>
            </div>
            <span className="text-emerald">Open</span>
          </button>

          <button type="button" className="option-card" onClick={() => setActiveModal('social-hub')}>
            <div>
              <div className="option-title">
                <UsersIcon size={15} /> Start a Jam or Blend (2–10)
              </div>
              <div className="option-desc">Real-time queue, match % score & In-App Messages</div>
            </div>
            <span className="text-emerald">Open</span>
          </button>

          <button
            type="button"
            className="option-card"
            onClick={() => {
              openPlaylist(collabPlaylist.id);
              setActiveModal(null);
            }}
          >
            <div>
              <div className="option-title">Collaborative Playlist</div>
              <div className="option-desc">Open {collabPlaylist.title} ({collabPlaylist.contributors.length} editors)</div>
            </div>
            <span className="text-emerald">View</span>
          </button>

          <button type="button" className="option-card" onClick={() => setActiveModal('audio-quality')}>
            <div>
              <div className="option-title">
                <SlidersIcon size={15} /> Platinum Lossless, EQ & DAC Mode
              </div>
              <div className="option-desc">24-bit/44.1kHz FLAC, 5-band EQ, Offline & Sleep Timer</div>
            </div>
            <span className="text-emerald">Open</span>
          </button>

          <button type="button" className="option-card" onClick={() => setActiveModal('wrapped')}>
            <div>
              <div className="option-title">2026 Wrapped / Year in Review</div>
              <div className="option-desc">Top artists, songs, genres & Audio Aura</div>
            </div>
            <span className="text-emerald">View</span>
          </button>

          <button type="button" className="option-card" onClick={() => setActiveModal('ecosystem')}>
            <div>
              <div className="option-title">Events, Audiobooks & Integrations</div>
              <div className="option-desc">Nearby concerts, ChatGPT, IG Stories, Discord, DJ bridge</div>
            </div>
            <span className="text-emerald">Open</span>
          </button>
        </div>
      </div>
    </div>
  );
}

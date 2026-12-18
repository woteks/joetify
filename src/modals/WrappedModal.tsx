'use client';

import React from 'react';
import { SparklesIcon, XIcon } from '@/components/Icons';
import { WRAPPED_SUMMARY } from '@/data/mockCatalog';
import { usePlayer } from '@/state/PlayerContext';

export function WrappedModal() {
  const { user, setActiveModal, showToast } = usePlayer();

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Wrapped Year in Review">
      <div className="modal-sheet modal-wrapped">
        <div className="modal-head">
          <div>
            <h3>
              <SparklesIcon size={17} /> {WRAPPED_SUMMARY.year} Wrapped
            </h3>
            <p className="modal-sub">
              {user.name} • {WRAPPED_SUMMARY.topPercentileLabel}
            </p>
          </div>
          <button type="button" className="icon-btn" onClick={() => setActiveModal(null)}>
            <XIcon size={20} />
          </button>
        </div>

        <div className="modal-body-scroll">
          <div className="wrapped-hero-stats">
            <div className="wrapped-stat-card">
              <span className="wrapped-stat-label">Minutes Listened</span>
              <strong className="wrapped-stat-value">
                {WRAPPED_SUMMARY.totalMinutes.toLocaleString()}
              </strong>
            </div>
            <div className="wrapped-stat-card">
              <span className="wrapped-stat-label">Lossless FLAC Hours</span>
              <strong className="wrapped-stat-value">{WRAPPED_SUMMARY.losslessHours}h</strong>
            </div>
          </div>

          <div className="wrapped-aura-card">
            <span className="pill-emerald">YOUR AUDIO AURA</span>
            <h4>{WRAPPED_SUMMARY.audioAura}</h4>
          </div>

          <div className="setting-group">
            <div className="setting-group-title">Top Artists</div>
            {WRAPPED_SUMMARY.topArtists.map((a, idx) => (
              <div key={a.name} className="wrapped-list-row">
                <span>
                  <strong className="text-emerald">#{idx + 1}</strong> {a.name}
                </span>
                <span className="text-muted">{a.minutes.toLocaleString()} min</span>
              </div>
            ))}
          </div>

          <div className="setting-group">
            <div className="setting-group-title">Top Songs</div>
            {WRAPPED_SUMMARY.topSongs.map((s, idx) => (
              <div key={s.title} className="wrapped-list-row">
                <span>
                  <strong className="text-emerald">#{idx + 1}</strong> {s.title} — {s.artist}
                </span>
                <span className="text-muted">{s.plays} plays</span>
              </div>
            ))}
          </div>

          <div className="setting-group">
            <div className="setting-group-title">Top Genres</div>
            {WRAPPED_SUMMARY.topGenres.map((g) => (
              <div key={g.name} className="wrapped-genre-bar">
                <div className="setting-row-between">
                  <span>{g.name}</span>
                  <span>{g.sharePct}%</span>
                </div>
                <div className="progress-bar-thin">
                  <div className="progress-bar-thin-fill" style={{ width: `${g.sharePct}%` }} />
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            className="btn-emerald"
            onClick={() => showToast('Saved Wrapped 2026 Emerald Card for sharing')}
          >
            Share Wrapped Card
          </button>
        </div>
      </div>
    </div>
  );
}

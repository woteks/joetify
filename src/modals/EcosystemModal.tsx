'use client';

import React, { useState } from 'react';
import { CoverArt } from '@/components/CoverArt';
import { LockIcon, XIcon } from '@/components/Icons';
import { usePlayer } from '@/state/PlayerContext';

export function EcosystemModal() {
  const {
    user,
    audiobooks,
    tracks,
    liveEvents,
    integrations,
    toggleIntegrationConnection,
    runIntegrationAction,
    setActiveModal,
    showToast,
  } = usePlayer();

  const [tab, setTab] = useState<'events' | 'books-videos' | 'integrations'>('events');
  const [payloadPreview, setPayloadPreview] = useState<string | null>(null);

  const musicVideos = tracks.filter((t) => t.hasMusicVideo);

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Ecosystem and Integrations">
      <div className="modal-sheet">
        <div className="modal-head">
          <div>
            <h3>Events, Audiobooks, Videos & Integrations</h3>
            <p className="modal-sub">Concerts near you, gated media & third-party bridges</p>
          </div>
          <button type="button" className="icon-btn" onClick={() => setActiveModal(null)}>
            <XIcon size={20} />
          </button>
        </div>

        <div className="modal-tabs">
          <button type="button" className={`modal-tab ${tab === 'events' ? 'is-active' : ''}`} onClick={() => setTab('events')}>
            Live Events
          </button>
          <button type="button" className={`modal-tab ${tab === 'books-videos' ? 'is-active' : ''}`} onClick={() => setTab('books-videos')}>
            Books & Videos
          </button>
          <button type="button" className={`modal-tab ${tab === 'integrations' ? 'is-active' : ''}`} onClick={() => setTab('integrations')}>
            Integrations
          </button>
        </div>

        {tab === 'events' && (
          <div className="modal-body-scroll">
            {liveEvents.map((ev) => (
              <div key={ev.id} className="event-card">
                <CoverArt cover={ev.cover} size={58} />
                <div className="event-meta">
                  <div className="option-title">{ev.artist} — {ev.tourName}</div>
                  <div className="option-desc">
                    {ev.venue}, {ev.city} ({ev.distanceKm} km away)
                  </div>
                  <div className="option-desc">
                    {ev.dateLabel} • <strong className="text-emerald">{ev.priceLabel}</strong>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-emerald-sm"
                  onClick={() => showToast(`Opening official ticket portal for ${ev.artist}`)}
                >
                  Tickets
                </button>
              </div>
            ))}
          </div>
        )}

        {tab === 'books-videos' && (
          <div className="modal-body-scroll">
            <div className="setting-group">
              <div className="setting-group-title">Audiobooks Catalog ({user.tier})</div>
              {audiobooks.map((book) => {
                const locked = book.requiresPlatinumOrTopUp && user.tier !== 'Premium Platinum';
                return (
                  <div key={book.id} className="event-card">
                    <CoverArt cover={book.cover} size={54} />
                    <div className="event-meta">
                      <div className="option-title">
                        {book.title}
                        {book.requiresPlatinumOrTopUp && <span className="badge-platinum">PLATINUM / TOP-UP</span>}
                      </div>
                      <div className="option-desc">
                        {book.author} • {book.durationLabel} • {book.includedHoursRemaining}h left
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn-outline-sm"
                      onClick={() =>
                        showToast(
                          locked
                            ? 'Upgrade to Premium Platinum or add audiobook top-up hours'
                            : `Playing audiobook: ${book.title}`
                        )
                      }
                    >
                      {locked ? <LockIcon size={13} /> : 'Listen'}
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="setting-group">
              <div className="setting-group-title">Official Music Videos (Region: {user.region})</div>
              {musicVideos.map((mv) => {
                const regionBlocked = !mv.musicVideoRegionAllowed;
                const tierBlocked = user.tier === 'Free';
                return (
                  <div key={mv.id} className="event-card">
                    <CoverArt cover={mv.cover} size={50} />
                    <div className="event-meta">
                      <div className="option-title">{mv.title} — {mv.artist}</div>
                      <div className="option-desc">
                        {regionBlocked
                          ? `Unavailable in region (${user.region})`
                          : tierBlocked
                          ? 'Requires Paid Premium / Platinum'
                          : '4K HDR Music Video Available'}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn-outline-sm"
                      onClick={() =>
                        showToast(
                          regionBlocked
                            ? `Music video licensed outside ${user.region}`
                            : tierBlocked
                            ? 'Music Videos require Premium / Platinum'
                            : `Playing Music Video: ${mv.title}`
                        )
                      }
                    >
                      {regionBlocked || tierBlocked ? <LockIcon size={13} /> : 'Watch'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'integrations' && (
          <div className="modal-body-scroll">
            {integrations.map((intg) => (
              <div key={intg.id} className="integration-card">
                <div className="setting-row-between">
                  <div>
                    <div className="option-title">
                      {intg.name} <span className="pill-micro">{intg.category}</span>
                    </div>
                    <div className="option-desc">{intg.description}</div>
                    <div className="integration-status">{intg.statusText}</div>
                  </div>
                  <button
                    type="button"
                    className={`pill-btn ${intg.connected ? 'is-active-outline' : ''}`}
                    onClick={() => toggleIntegrationConnection(intg.id)}
                  >
                    {intg.connected ? 'Connected' : 'Connect'}
                  </button>
                </div>

                <div className="modal-actions-row">
                  <button
                    type="button"
                    className="btn-emerald-sm"
                    onClick={() => setPayloadPreview(runIntegrationAction(intg.id))}
                  >
                    {intg.actionLabel}
                  </button>
                </div>
              </div>
            ))}

            {payloadPreview && (
              <pre className="integration-payload">{payloadPreview}</pre>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

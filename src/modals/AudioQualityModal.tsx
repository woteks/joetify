'use client';

import React, { useState } from 'react';
import { LockIcon, SlidersIcon, XIcon } from '@/components/Icons';
import { usePlayer } from '@/state/PlayerContext';
import type { AudioQualityPreset, EqPresetId, SleepTimerMode, SubscriptionTier } from '@/types/music';

const BAND_LABELS = ['60Hz', '230Hz', '910Hz', '3.6kHz', '14kHz'];

export function AudioQualityModal() {
  const {
    user,
    setSubscriptionTier,
    playbackSettings,
    setAudioQuality,
    setCrossfadeSec,
    toggleGapless,
    toggleExclusiveMode,
    setSleepTimer,
    eqSettings,
    setEqPreset,
    setEqBand,
    setBassTreble,
    toggleEqEnabled,
    toggleVolumeNormalization,
    offlineDownloads,
    removeOfflineDownload,
    setActiveModal,
  } = usePlayer();

  const [customTimerMin, setCustomTimerMin] = useState(25);
  const [section, setSection] = useState<'quality' | 'eq' | 'offline'>('quality');

  const isPlatinum = user.tier === 'Premium Platinum';

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Audio Quality and EQ">
      <div className="modal-sheet">
        <div className="modal-head">
          <div>
            <h3>
              <SlidersIcon size={17} /> Audio Quality, EQ & Offline
            </h3>
            <p className="modal-sub">
              Active Plan: <strong className="text-emerald">{user.tier}</strong>
            </p>
          </div>
          <button type="button" className="icon-btn" onClick={() => setActiveModal(null)}>
            <XIcon size={20} />
          </button>
        </div>

        {/* Plan Switcher to preview Platinum & Paid gating */}
        <div className="tier-switcher">
          {(['Free', 'Premium Individual', 'Premium Platinum'] as SubscriptionTier[]).map((tier) => (
            <button
              key={tier}
              type="button"
              className={`tier-pill ${user.tier === tier ? 'is-active' : ''}`}
              onClick={() => setSubscriptionTier(tier)}
            >
              {tier}
            </button>
          ))}
        </div>

        <div className="modal-tabs">
          <button
            type="button"
            className={`modal-tab ${section === 'quality' ? 'is-active' : ''}`}
            onClick={() => setSection('quality')}
          >
            Lossless & Playback
          </button>
          <button
            type="button"
            className={`modal-tab ${section === 'eq' ? 'is-active' : ''}`}
            onClick={() => setSection('eq')}
          >
            Equalizer (5-Band)
          </button>
          <button
            type="button"
            className={`modal-tab ${section === 'offline' ? 'is-active' : ''}`}
            onClick={() => setSection('offline')}
          >
            Offline & Timer
          </button>
        </div>

        {section === 'quality' && (
          <div className="modal-body-scroll">
            <div className="setting-group">
              <div className="setting-group-title">Streaming Audio Quality</div>
              {(
                [
                  { id: 'low-96', label: 'Low • 96 kbps AAC', desc: 'Data saver mode' },
                  { id: 'normal-160', label: 'Normal • 160 kbps OGG', desc: 'Standard stream' },
                  { id: 'high-320', label: 'Very High • 320 kbps OGG', desc: 'Premium transparent audio' },
                  {
                    id: 'lossless-flac-24-44',
                    label: 'Lossless FLAC • Up to 24-bit / 44.1 kHz',
                    desc: 'Uncompressed studio master',
                    platinumOnly: true,
                  },
                ] as { id: AudioQualityPreset; label: string; desc: string; platinumOnly?: boolean }[]
              ).map((opt) => {
                const locked = opt.platinumOnly && !isPlatinum;
                const active = playbackSettings.quality === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    className={`option-card ${active ? 'is-selected' : ''} ${locked ? 'is-locked' : ''}`}
                    onClick={() => setAudioQuality(opt.id)}
                  >
                    <div>
                      <div className="option-title">
                        {opt.label}
                        {opt.platinumOnly && <span className="badge-platinum">PREMIUM PLATINUM</span>}
                      </div>
                      <div className="option-desc">{opt.desc}</div>
                    </div>
                    <span>{locked ? <LockIcon size={15} /> : active ? '●' : '○'}</span>
                  </button>
                );
              })}
            </div>

            <div className="setting-group">
              <div className="setting-row-between">
                <div>
                  <div className="option-title">Crossfade ({playbackSettings.crossfadeSec}s)</div>
                  <div className="option-desc">Smooth transition overlap between tracks</div>
                </div>
                <input
                  type="range"
                  min={0}
                  max={12}
                  value={playbackSettings.crossfadeSec}
                  onChange={(e) => setCrossfadeSec(Number(e.target.value))}
                  className="emerald-range-sm"
                />
              </div>

              <label className="toggle-row">
                <div>
                  <div className="option-title">Gapless Playback</div>
                  <div className="option-desc">Seamless album transitions with zero silence</div>
                </div>
                <input
                  type="checkbox"
                  checked={playbackSettings.gaplessPlayback}
                  onChange={toggleGapless}
                />
              </label>

              <label className="toggle-row">
                <div>
                  <div className="option-title">
                    Exclusive Mode (Desktop / Companion DAC)
                    <span className="badge-platinum">PLATINUM</span>
                  </div>
                  <div className="option-desc">
                    Direct hardware control: {playbackSettings.selectedDacName}
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={playbackSettings.exclusiveMode}
                  onChange={toggleExclusiveMode}
                />
              </label>
            </div>
          </div>
        )}

        {section === 'eq' && (
          <div className="modal-body-scroll">
            <label className="toggle-row">
              <div>
                <div className="option-title">Multi-Band Equalizer (Live Web Audio)</div>
                <div className="option-desc">Active on audio output filters</div>
              </div>
              <input type="checkbox" checked={eqSettings.enabled} onChange={toggleEqEnabled} />
            </label>

            <div className="chip-row-wrap">
              {(['flat', 'bass-boost', 'vocal-clarity', 'electronic', 'acoustic'] as Exclude<EqPresetId, 'custom'>[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  className={`filter-chip ${eqSettings.preset === p ? 'is-active' : ''}`}
                  onClick={() => setEqPreset(p)}
                >
                  {p}
                </button>
              ))}
            </div>

            <div className="eq-sliders-grid">
              {eqSettings.bands.map((db, idx) => (
                <div key={BAND_LABELS[idx]} className="eq-band-col">
                  <span className="eq-db">{db > 0 ? `+${db}` : db}dB</span>
                  <input
                    type="range"
                    min={-12}
                    max={12}
                    value={db}
                    onChange={(e) => setEqBand(idx, Number(e.target.value))}
                    className="eq-vertical-slider"
                    aria-label={`${BAND_LABELS[idx]} gain`}
                  />
                  <span className="eq-freq">{BAND_LABELS[idx]}</span>
                </div>
              ))}
            </div>

            <div className="setting-row-between">
              <span>Bass Boost (+{eqSettings.bassBoostDb} dB)</span>
              <input
                type="range"
                min={0}
                max={8}
                value={eqSettings.bassBoostDb}
                onChange={(e) => setBassTreble(Number(e.target.value), eqSettings.trebleBoostDb)}
              />
            </div>

            <div className="setting-row-between">
              <span>Treble Clarity (+{eqSettings.trebleBoostDb} dB)</span>
              <input
                type="range"
                min={0}
                max={8}
                value={eqSettings.trebleBoostDb}
                onChange={(e) => setBassTreble(eqSettings.bassBoostDb, Number(e.target.value))}
              />
            </div>

            <label className="toggle-row">
              <div>
                <div className="option-title">Volume Normalization</div>
                <div className="option-desc">Consistent loudness across albums and podcasts</div>
              </div>
              <input
                type="checkbox"
                checked={eqSettings.volumeNormalization}
                onChange={toggleVolumeNormalization}
              />
            </label>
          </div>
        )}

        {section === 'offline' && (
          <div className="modal-body-scroll">
            <div className="setting-group">
              <div className="setting-group-title">Sleep Timer</div>
              <div className="chip-row-wrap">
                {(['off', '15m', '30m', '45m', 'end-of-track'] as SleepTimerMode[]).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    className={`filter-chip ${playbackSettings.sleepTimerMode === mode ? 'is-active' : ''}`}
                    onClick={() => setSleepTimer(mode)}
                  >
                    {mode}
                  </button>
                ))}
              </div>
              <div className="custom-timer-row">
                <input
                  type="number"
                  min={1}
                  max={180}
                  value={customTimerMin}
                  onChange={(e) => setCustomTimerMin(Number(e.target.value))}
                  className="dark-input-sm"
                />
                <button
                  type="button"
                  className="btn-outline-sm"
                  onClick={() => setSleepTimer('custom', customTimerMin)}
                >
                  Set Custom ({customTimerMin}m)
                </button>
                {playbackSettings.sleepTimerRemainingSec > 0 && (
                  <span className="text-emerald">
                    {Math.ceil(playbackSettings.sleepTimerRemainingSec / 60)}m left
                  </span>
                )}
              </div>
            </div>

            <div className="setting-group">
              <div className="setting-row-between">
                <span className="setting-group-title">Offline Downloads ({user.tier})</span>
                <span className="modal-sub">
                  {user.storageUsedGb} / {user.storageLimitGb} GB used
                </span>
              </div>

              {user.tier === 'Free' && (
                <div className="taste-excluded-pill">
                  Offline Downloads require Premium Individual or Premium Platinum.
                </div>
              )}

              {offlineDownloads.map((dl) => (
                <div key={dl.id} className="download-row">
                  <div className="download-meta">
                    <div className="option-title">{dl.title}</div>
                    <div className="option-desc">
                      {dl.qualityLabel} • {dl.sizeMb} MB • {dl.status} ({dl.progressPct}%)
                    </div>
                    <div className="progress-bar-thin">
                      <div className="progress-bar-thin-fill" style={{ width: `${dl.progressPct}%` }} />
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn-outline-sm"
                    onClick={() => removeOfflineDownload(dl.id)}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

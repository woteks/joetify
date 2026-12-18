'use client';

import React, { useState } from 'react';
import { MicIcon, SparklesIcon, XIcon } from '@/components/Icons';
import { usePlayer } from '@/state/PlayerContext';
import type { TrackMixConfig } from '@/types/music';

export function AiHubModal() {
  const {
    aiDjActive,
    aiDjNarration,
    toggleAiDj,
    triggerAiDjNextDrop,
    generateAiPlaylist,
    openPlaylist,
    playlists,
    currentTrack,
    updateTrackMix,
    setActiveModal,
  } = usePlayer();

  const [prompt, setPrompt] = useState('Emerald late night synth & lossless coding focus');
  const [mood, setMood] = useState('Midnight Synth');
  const [listeningVoice, setListeningVoice] = useState(false);

  const curatedMixes = playlists.filter((p) => p.kind === 'curated');

  const handleVoiceSimulate = () => {
    setListeningVoice(true);
    window.setTimeout(() => {
      setPrompt('Chill Jakarta rain neo-soul 95 BPM for relaxing');
      setListeningVoice(false);
    }, 900);
  };

  const handleGenerate = async (mode: 'text' | 'voice') => {
    const created = await generateAiPlaylist(prompt, mode);
    openPlaylist(created.id);
    setActiveModal(null);
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="AI Personalization Studio">
      <div className="modal-sheet">
        <div className="modal-head">
          <div>
            <h3>
              <SparklesIcon size={17} /> AI DJ, Prompt Playlist & Mix Studio
            </h3>
            <p className="modal-sub">AI curation, Voice &quot;Talk to&quot; prompt, BPM transitions</p>
          </div>
          <button type="button" className="icon-btn" onClick={() => setActiveModal(null)}>
            <XIcon size={20} />
          </button>
        </div>

        <div className="modal-body-scroll">
          {/* AI DJ Section */}
          <div className="setting-group">
            <div className="setting-row-between">
              <div>
                <div className="option-title">AI DJ Mode</div>
                <div className="option-desc">Spoken AI commentary before track transitions</div>
              </div>
              <button
                type="button"
                className={`pill-btn ${aiDjActive ? 'is-active-outline' : ''}`}
                onClick={toggleAiDj}
              >
                {aiDjActive ? 'AI DJ Active' : 'Start AI DJ'}
              </button>
            </div>

            <div className="chip-row-wrap">
              {['Midnight Synth', 'High-Energy Drive', 'Rainy Acoustic', 'Club Transition'].map((m) => (
                <button
                  key={m}
                  type="button"
                  className={`filter-chip ${mood === m ? 'is-active' : ''}`}
                  onClick={() => {
                    setMood(m);
                    void triggerAiDjNextDrop(m);
                  }}
                >
                  {m}
                </button>
              ))}
            </div>

            {aiDjNarration && (
              <div className="ai-dj-banner">
                <p className="ai-dj-script">{aiDjNarration.script}</p>
              </div>
            )}
          </div>

          {/* Playlist AI & Voice/Text Prompt ("Talk to") */}
          <div className="setting-group">
            <div className="setting-group-title">Playlist AI & Voice/Text Prompt (&quot;Talk to&quot;)</div>
            <div className="ai-prompt-box">
              <textarea
                rows={2}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="dark-textarea"
                placeholder="Describe mood, BPM, genre, or scenario..."
              />
              <div className="modal-actions-row">
                <button
                  type="button"
                  className="btn-emerald"
                  onClick={() => void handleGenerate('text')}
                >
                  Generate Playlist
                </button>
                <button
                  type="button"
                  className={`btn-outline ${listeningVoice ? 'is-listening' : ''}`}
                  onClick={handleVoiceSimulate}
                >
                  <MicIcon size={15} /> {listeningVoice ? 'Listening...' : 'Voice "Talk to"'}
                </button>
              </div>
            </div>
          </div>

          {/* Mix & Transition Control per Track */}
          <div className="setting-group">
            <div className="setting-group-title">
              Mix & Transition: {currentTrack.title} ({currentTrack.mix.musicalKey})
            </div>

            <div className="setting-row-between">
              <span>Tempo: {currentTrack.mix.bpm} BPM</span>
              <input
                type="range"
                min={70}
                max={150}
                value={currentTrack.mix.bpm}
                onChange={(e) => updateTrackMix(currentTrack.id, { bpm: Number(e.target.value) })}
              />
            </div>

            <div className="setting-row-between">
              <span>Fade Out: {currentTrack.mix.fadeOutSec}s</span>
              <input
                type="range"
                min={0}
                max={12}
                value={currentTrack.mix.fadeOutSec}
                onChange={(e) => updateTrackMix(currentTrack.id, { fadeOutSec: Number(e.target.value) })}
              />
            </div>

            <div className="chip-row-wrap">
              {(['beatmatch', 'crossfade', 'echo-out', 'cut'] as TrackMixConfig['transitionType'][]).map((tr) => (
                <button
                  key={tr}
                  type="button"
                  className={`filter-chip ${currentTrack.mix.transitionType === tr ? 'is-active' : ''}`}
                  onClick={() => updateTrackMix(currentTrack.id, { transitionType: tr })}
                >
                  {tr}
                </button>
              ))}
            </div>
          </div>

          {/* Automated Curations: Discover Weekly, Release Radar, Daily Mix, Daylist */}
          <div className="setting-group">
            <div className="setting-group-title">Automated Curations</div>
            <div className="curated-grid-2">
              {curatedMixes.map((pl) => (
                <button
                  key={pl.id}
                  type="button"
                  className="option-card"
                  onClick={() => {
                    openPlaylist(pl.id);
                    setActiveModal(null);
                  }}
                >
                  <div>
                    <div className="option-title">{pl.title}</div>
                    <div className="option-desc">{pl.daylistMoodWindow ?? pl.subtitle}</div>
                  </div>
                  <span className="text-emerald">Open</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

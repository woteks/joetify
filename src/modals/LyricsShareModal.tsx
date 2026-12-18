'use client';

import React, { useMemo, useState } from 'react';
import { CoverArt } from '@/components/CoverArt';
import { ShareIcon, XIcon } from '@/components/Icons';
import { usePlayer } from '@/state/PlayerContext';

export function LyricsShareModal() {
  const {
    currentTrack,
    positionSec,
    seekTo,
    setActiveModal,
    sendMessage,
    showToast,
  } = usePlayer();

  const [selectedIndices, setSelectedIndices] = useState<number[]>([0, 1]);
  const [shareMode, setShareMode] = useState(false);

  const activeLineIndex = useMemo(() => {
    let idx = 0;
    currentTrack.lyrics.forEach((line, i) => {
      if (positionSec >= line.timeSec) idx = i;
    });
    return idx;
  }, [currentTrack.lyrics, positionSec]);

  const toggleLineSelection = (index: number) => {
    setSelectedIndices((prev) => {
      if (prev.includes(index)) return prev.filter((i) => i !== index);
      if (prev.length >= 3) return [...prev.slice(1), index];
      return [...prev, index].sort((a, b) => a - b);
    });
  };

  const selectedSnippet = selectedIndices
    .map((i) => currentTrack.lyrics[i]?.text)
    .filter(Boolean)
    .join('\n');

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Synced Lyrics">
      <div className="modal-sheet modal-lyrics">
        <div className="modal-head">
          <div>
            <h3>Synced Lyrics</h3>
            <p className="modal-sub">
              {currentTrack.title} • {currentTrack.artist}
            </p>
          </div>
          <div className="modal-head-actions">
            <button
              type="button"
              className={`pill-btn ${shareMode ? 'is-active-outline' : ''}`}
              onClick={() => setShareMode((m) => !m)}
            >
              <ShareIcon size={14} /> {shareMode ? 'Back to Lyrics' : 'Share Snippet'}
            </button>
            <button type="button" className="icon-btn" onClick={() => setActiveModal(null)}>
              <XIcon size={20} />
            </button>
          </div>
        </div>

        {!shareMode ? (
          <div className="lyrics-scroll">
            {currentTrack.lyrics.map((line, i) => {
              const active = i === activeLineIndex;
              return (
                <button
                  key={`${line.timeSec}-${i}`}
                  type="button"
                  className={`lyric-line-btn ${active ? 'is-active' : ''}`}
                  onClick={() => seekTo(line.timeSec)}
                >
                  <span className="lyric-time">{Math.floor(line.timeSec / 60)}:{(line.timeSec % 60).toString().padStart(2, '0')}</span>
                  <span>{line.text}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="lyric-share-panel">
            <p className="modal-hint">Select up to 3 lines to build a social Lyric Card:</p>
            <div className="lyrics-select-list">
              {currentTrack.lyrics.map((line, i) => {
                const picked = selectedIndices.includes(i);
                return (
                  <button
                    key={`sel-${i}`}
                    type="button"
                    className={`lyric-pick-row ${picked ? 'is-picked' : ''}`}
                    onClick={() => toggleLineSelection(i)}
                  >
                    {line.text}
                  </button>
                );
              })}
            </div>

            <div className="lyric-card-preview">
              <div className="lyric-card-head">
                <CoverArt cover={currentTrack.cover} size={36} />
                <div>
                  <div className="lyric-card-song">{currentTrack.title}</div>
                  <div className="lyric-card-artist">{currentTrack.artist}</div>
                </div>
              </div>
              <blockquote className="lyric-card-quote">
                {selectedSnippet || 'Select at least one lyric line'}
              </blockquote>
              <div className="lyric-card-foot">SPOTIFY EMERALD • 24-BIT LYRICS</div>
            </div>

            <div className="modal-actions-row">
              <button
                type="button"
                className="btn-emerald"
                onClick={() => showToast('Shared Emerald Lyric Card to Instagram Stories')}
              >
                Share to Instagram Stories
              </button>
              <button
                type="button"
                className="btn-outline"
                onClick={() => {
                  void sendMessage(`"${selectedSnippet}"`, currentTrack.id);
                  showToast('Sent lyric snippet to In-App Messages');
                }}
              >
                Send in DM
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

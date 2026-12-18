'use client';

import React, { useState } from 'react';
import { UsersIcon, XIcon } from '@/components/Icons';
import { usePlayer } from '@/state/PlayerContext';

export function SocialHubModal() {
  const {
    jamSession,
    toggleJamActive,
    joinJamByCode,
    addTrackToJamQueue,
    currentTrack,
    tracks,
    blends,
    recomputeBlendScore,
    playlists,
    messages,
    sendMessage,
    friendActivity,
    playbackSettings,
    togglePrivateSession,
    setActiveModal,
    showToast,
  } = usePlayer();

  const [tab, setTab] = useState<'jam' | 'blend' | 'messages' | 'collab'>('jam');
  const [joinCodeInput, setJoinCodeInput] = useState(jamSession.code);
  const [dmInput, setDmInput] = useState('');

  const collabPlaylist = playlists.find((p) => p.isCollaborative) ?? playlists[0];

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Social and Collaboration">
      <div className="modal-sheet">
        <div className="modal-head">
          <div>
            <h3>
              <UsersIcon size={17} /> Social, Jam, Blend & Messages
            </h3>
            <p className="modal-sub">Real-time listening, 2–10 person Blends & In-App DM</p>
          </div>
          <button type="button" className="icon-btn" onClick={() => setActiveModal(null)}>
            <XIcon size={20} />
          </button>
        </div>

        <div className="modal-tabs">
          <button type="button" className={`modal-tab ${tab === 'jam' ? 'is-active' : ''}`} onClick={() => setTab('jam')}>
            Jam
          </button>
          <button type="button" className={`modal-tab ${tab === 'blend' ? 'is-active' : ''}`} onClick={() => setTab('blend')}>
            Blend
          </button>
          <button type="button" className={`modal-tab ${tab === 'messages' ? 'is-active' : ''}`} onClick={() => setTab('messages')}>
            Messages
          </button>
          <button type="button" className={`modal-tab ${tab === 'collab' ? 'is-active' : ''}`} onClick={() => setTab('collab')}>
            Collab & Friends
          </button>
        </div>

        {tab === 'jam' && (
          <div className="modal-body-scroll">
            <div className="setting-group">
              <div className="setting-row-between">
                <div>
                  <div className="option-title">Jam Session • {jamSession.code}</div>
                  <div className="option-desc">{jamSession.inviteUrl}</div>
                </div>
                <button
                  type="button"
                  className={`pill-btn ${jamSession.active ? 'is-active-outline' : ''}`}
                  onClick={toggleJamActive}
                >
                  {jamSession.active ? 'Live ON' : 'Start Jam'}
                </button>
              </div>

              <div className="modal-actions-row">
                <button
                  type="button"
                  className="btn-emerald-sm"
                  onClick={() => showToast(`Copied invite link: ${jamSession.inviteUrl}`)}
                >
                  Copy Invite Link
                </button>
                <button
                  type="button"
                  className="btn-outline-sm"
                  onClick={() => void addTrackToJamQueue(currentTrack.id)}
                >
                  + Add &quot;{currentTrack.title}&quot;
                </button>
              </div>

              <form
                className="comment-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  void joinJamByCode(joinCodeInput);
                }}
              >
                <input
                  type="text"
                  value={joinCodeInput}
                  onChange={(e) => setJoinCodeInput(e.target.value)}
                  placeholder="Enter Jam code..."
                  className="dark-input"
                />
                <button type="submit" className="btn-outline-sm">
                  Join Code
                </button>
              </form>
            </div>

            <div className="setting-group">
              <div className="setting-group-title">
                Participants ({jamSession.participants.length})
              </div>
              {jamSession.participants.map((p) => (
                <div key={p.id} className="friend-row">
                  <span className="avatar-xs">{p.initials}</span>
                  <div className="friend-meta">
                    <div className="option-title">
                      {p.name} {p.isHost && <span className="badge-platinum">HOST</span>}
                    </div>
                    <div className="option-desc">{p.deviceLabel}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="setting-group">
              <div className="setting-group-title">
                Shared Queue ({jamSession.sharedQueueTrackIds.length})
              </div>
              {jamSession.sharedQueueTrackIds.map((id, i) => {
                const tr = tracks.find((t) => t.id === id);
                if (!tr) return null;
                return (
                  <div key={`${id}-${i}`} className="option-card">
                    <div>
                      <div className="option-title">{tr.title}</div>
                      <div className="option-desc">{tr.artist}</div>
                    </div>
                    <span className="text-emerald">#{i + 1}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'blend' && (
          <div className="modal-body-scroll">
            {blends.map((bl) => (
              <div key={bl.id} className="blend-card">
                <div className="setting-row-between">
                  <div>
                    <div className="option-title">{bl.title}</div>
                    <div className="option-desc">{bl.members.length} / 10 listeners</div>
                  </div>
                  <div className="blend-score-badge">{bl.matchScorePct}% Match</div>
                </div>
                <p className="blend-insight">{bl.tasteInsight}</p>
                <div className="chip-row-wrap">
                  {bl.members.map((m) => (
                    <span key={m.id} className="filter-chip">
                      {m.name} • {m.topGenre}
                    </span>
                  ))}
                </div>
                <button
                  type="button"
                  className="btn-outline-sm"
                  onClick={() => void recomputeBlendScore(bl.id)}
                >
                  Refresh Blend Score
                </button>
              </div>
            ))}
          </div>
        )}

        {tab === 'messages' && (
          <div className="modal-body-scroll">
            <div className="dm-thread">
              {messages.map((m) => {
                const sharedTrack = m.sharedTrackId ? tracks.find((t) => t.id === m.sharedTrackId) : null;
                return (
                  <div key={m.id} className={`dm-bubble ${m.isMe ? 'is-me' : ''}`}>
                    <div className="dm-head">
                      <strong>{m.senderName}</strong> • {m.sentAt}
                    </div>
                    <p>{m.text}</p>
                    {sharedTrack && (
                      <div className="dm-shared-track">
                        ♫ {sharedTrack.title} — {sharedTrack.artist}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <form
              className="comment-form"
              onSubmit={(e) => {
                e.preventDefault();
                void sendMessage(dmInput);
                setDmInput('');
              }}
            >
              <input
                type="text"
                value={dmInput}
                onChange={(e) => setDmInput(e.target.value)}
                placeholder="Send message or discuss a track..."
                className="dark-input"
              />
              <button type="submit" className="btn-emerald-sm">
                Send
              </button>
            </form>
            <button
              type="button"
              className="btn-outline-sm"
              onClick={() => void sendMessage(`Listening to ${currentTrack.title} right now!`, currentTrack.id)}
            >
              Share Current Track ({currentTrack.title})
            </button>
          </div>
        )}

        {tab === 'collab' && (
          <div className="modal-body-scroll">
            <label className="toggle-row">
              <div>
                <div className="option-title">Private Session</div>
                <div className="option-desc">Hide listening activity from Friend Activity panel</div>
              </div>
              <input
                type="checkbox"
                checked={playbackSettings.privateSession}
                onChange={togglePrivateSession}
              />
            </label>

            <div className="setting-group">
              <div className="setting-group-title">
                Collaborative Playlist Contributors: {collabPlaylist.title}
              </div>
              {collabPlaylist.contributors.map((c) => (
                <div key={c.id} className="friend-row">
                  <span className="avatar-xs">{c.initials}</span>
                  <div className="friend-meta">
                    <div className="option-title">
                      {c.name} • <span className="text-emerald">{c.role}</span>
                    </div>
                    <div className="option-desc">
                      Added {c.addedCount} songs • Active {c.lastActive}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="setting-group">
              <div className="setting-group-title">Friend Activity</div>
              {friendActivity.map((fa) => (
                <div key={fa.id} className="friend-row">
                  <span className="avatar-xs">{fa.initials}</span>
                  <div className="friend-meta">
                    <div className="option-title">{fa.name}</div>
                    <div className="option-desc">
                      {fa.trackTitle} • {fa.artist} ({fa.contextName})
                    </div>
                  </div>
                  <span className="text-muted">{fa.isOnline ? 'Live' : `${fa.minutesAgo}m`}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

'use client';

import React, { useMemo, useState } from 'react';
import { BottomNav } from '@/components/BottomNav';
import { CoverArt } from '@/components/CoverArt';
import {
  BellIcon,
  ChevronLeftIcon,
  DownloadIcon,
  MoreDotsIcon,
  PauseIcon,
  PlayIcon,
  PlusIcon,
  SettingsIcon,
  ShareIcon,
} from '@/components/Icons';
import { usePlayer } from '@/state/PlayerContext';

type PodcastTab = 'Episodes' | 'About' | 'More like this';

export function PodcastDetailScreen() {
  const {
    podcastShow,
    activeEpisodeId,
    setActiveEpisodeId,
    toggleFollowPodcast,
    togglePodcastNotifications,
    voteEpisodePoll,
    addEpisodeComment,
    queueOfflineDownload,
    setActiveScreen,
    setActiveModal,
    showToast,
  } = usePlayer();

  const [activeTab, setActiveTab] = useState<PodcastTab>('Episodes');
  const [playingEpisodeId, setPlayingEpisodeId] = useState<string | null>(null);
  const [commentInput, setCommentInput] = useState('');
  const [showInteractivePanel, setShowInteractivePanel] = useState<boolean>(true);

  const trailer = useMemo(
    () => podcastShow.episodes.find((e) => e.id === podcastShow.trailerEpisodeId) ?? podcastShow.episodes[0],
    [podcastShow]
  );

  const regularEpisodes = useMemo(
    () => podcastShow.episodes.filter((e) => !e.isTrailer),
    [podcastShow.episodes]
  );

  const selectedEpisode = useMemo(
    () => podcastShow.episodes.find((e) => e.id === activeEpisodeId) ?? regularEpisodes[0],
    [podcastShow.episodes, activeEpisodeId, regularEpisodes]
  );

  const handleToggleEpisodePlay = (epId: string, title: string) => {
    setActiveEpisodeId(epId);
    setPlayingEpisodeId((prev) => {
      const next = prev === epId ? null : epId;
      if (next) showToast(`Playing episode: ${title}`);
      return next;
    });
  };

  return (
    <div className="screen screen-with-nav screen-podcast">
      <div className="screen-scroll">
        <div className="pod-header-bg">
          <div className="pl-topbar">
            <button
              type="button"
              className="icon-btn"
              aria-label="Back"
              onClick={() => setActiveScreen('library')}
            >
              <ChevronLeftIcon size={24} />
            </button>
          </div>

          {/* Show Header matching Screen 3 */}
          <div className="pod-hero-row">
            <CoverArt cover={podcastShow.cover} size={86} />
            <div className="pod-hero-meta">
              <h1 className="pod-title">{podcastShow.title}</h1>
              <p className="pod-publisher">{podcastShow.publisher}</p>
            </div>
          </div>

          <p className="pod-rating-line">
            ★ {podcastShow.rating} ({podcastShow.ratingCountLabel}) • {podcastShow.categories.join(' • ')}
          </p>

          {/* Follow / Notification / Settings row matching Screen 3 */}
          <div className="pod-controls-row">
            <CoverArt cover={trailer.cover} size={30} />
            <button
              type="button"
              className={`pill-btn ${podcastShow.isFollowing ? 'is-active-outline' : ''}`}
              onClick={toggleFollowPodcast}
            >
              {podcastShow.isFollowing ? 'Following' : 'Follow'}
            </button>
            <button
              type="button"
              className={`circle-icon-btn ${podcastShow.notificationsEnabled ? 'text-emerald' : ''}`}
              aria-label="Episode notifications"
              onClick={togglePodcastNotifications}
            >
              <BellIcon size={16} filled={podcastShow.notificationsEnabled} />
            </button>
            <button
              type="button"
              className="circle-icon-btn"
              aria-label="Podcast settings"
              onClick={() => setActiveModal('audio-quality')}
            >
              <SettingsIcon size={16} />
            </button>
            <button
              type="button"
              className="icon-btn"
              aria-label="More podcast options"
              onClick={() => setShowInteractivePanel((v) => !v)}
            >
              <MoreDotsIcon size={18} />
            </button>
          </div>

          {/* Featured Trailer Card matching Screen 3 */}
          <div className="pod-trailer-card">
            <button
              type="button"
              className="pod-trailer-play"
              aria-label="Play trailer"
              onClick={() => handleToggleEpisodePlay(trailer.id, trailer.title)}
            >
              {playingEpisodeId === trailer.id ? <PauseIcon size={18} /> : <PlayIcon size={18} />}
            </button>
            <div className="pod-trailer-info">
              <div className="pod-trailer-title">{trailer.title}</div>
              <div className="pod-trailer-sub">
                <span className="pill-micro">Trailer</span>
                <span>{trailer.durationLabel}</span>
              </div>
            </div>
            <MoreDotsIcon size={16} />
          </div>

          {/* Tabs: Episodes / About / More like this */}
          <div className="pod-tabs">
            {(['Episodes', 'About', 'More like this'] as PodcastTab[]).map((tab) => (
              <button
                key={tab}
                type="button"
                className={`pod-tab ${activeTab === tab ? 'is-active' : ''}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'Episodes' && (
          <div className="pod-episodes-section">
            <div className="pod-sort-row">
              <span>⇅ All Episodes • Newest</span>
              <button
                type="button"
                className="text-link-emerald"
                onClick={() => setShowInteractivePanel((v) => !v)}
              >
                {showInteractivePanel ? 'Hide Video & Poll' : 'Show Video & Poll'}
              </button>
            </div>

            {/* Video Podcast + Synced Transcript + Poll + Comments */}
            {showInteractivePanel && selectedEpisode && (
              <div className="pod-interactive-box">
                <div className="pod-video-preview">
                  <span className="pill-emerald">
                    {selectedEpisode.isVideoEpisode ? 'VIDEO PODCAST • 1080p' : 'AUDIO EPISODE'}
                  </span>
                  <div className="pod-video-title">{selectedEpisode.title}</div>
                  <p className="pod-video-status">
                    {playingEpisodeId === selectedEpisode.id ? '▶ Playing now with synced transcript' : 'Tap Play on any episode below'}
                  </p>
                </div>

                {/* Synced Transcript */}
                <div className="pod-subblock">
                  <div className="pod-subblock-title">Synced Transcript</div>
                  <div className="transcript-list">
                    {selectedEpisode.transcript.map((seg) => (
                      <div key={seg.timeSec} className="transcript-line">
                        <span className="transcript-speaker">{seg.speaker}:</span> {seg.text}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Interactive Poll */}
                {selectedEpisode.poll && (
                  <div className="pod-subblock">
                    <div className="pod-subblock-title">
                      Interactive Poll • {selectedEpisode.poll.closesAt}
                    </div>
                    <p className="poll-question">{selectedEpisode.poll.question}</p>
                    <div className="poll-options">
                      {selectedEpisode.poll.options.map((opt) => {
                        const total = selectedEpisode.poll!.options.reduce((a, b) => a + b.votes, 0);
                        const pct = total ? Math.round((opt.votes / total) * 100) : 0;
                        const voted = selectedEpisode.poll!.votedOptionId === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            className={`poll-option-btn ${voted ? 'is-voted' : ''}`}
                            onClick={() => voteEpisodePoll(selectedEpisode.id, opt.id)}
                          >
                            <div className="poll-option-fill" style={{ width: `${pct}%` }} />
                            <span className="poll-option-label">{opt.label}</span>
                            <span className="poll-option-pct">{pct}%</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Episode Comments */}
                <div className="pod-subblock">
                  <div className="pod-subblock-title">
                    Episode Comments ({selectedEpisode.comments.length})
                  </div>
                  <form
                    className="comment-form"
                    onSubmit={(e) => {
                      e.preventDefault();
                      addEpisodeComment(selectedEpisode.id, commentInput);
                      setCommentInput('');
                    }}
                  >
                    <input
                      type="text"
                      value={commentInput}
                      onChange={(e) => setCommentInput(e.target.value)}
                      placeholder="Add a comment on this episode..."
                      className="dark-input"
                    />
                    <button type="submit" className="btn-emerald-sm">
                      Post
                    </button>
                  </form>
                  <div className="comments-list">
                    {selectedEpisode.comments.map((cm) => (
                      <div key={cm.id} className="comment-row">
                        <span className="avatar-xs">{cm.initials}</span>
                        <div>
                          <div className="comment-meta">
                            <strong>{cm.author}</strong> • {cm.timestamp}
                          </div>
                          <div className="comment-text">{cm.text}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Episode Cards matching Screen 3 */}
            {regularEpisodes.map((ep) => {
              const epPlaying = playingEpisodeId === ep.id;
              return (
                <article key={ep.id} className="pod-episode-card">
                  <div className="pod-ep-top">
                    <CoverArt cover={ep.cover} size={52} />
                    <div>
                      <h3 className="pod-ep-title">{ep.title}</h3>
                      {ep.isVideoEpisode && <span className="pod-video-tag">Video Episode</span>}
                    </div>
                  </div>

                  <p className="pod-ep-desc">{ep.description}</p>
                  <p className="pod-ep-meta">
                    {ep.publishedLabel} • {ep.durationLabel}
                  </p>

                  <div className="pod-ep-actions">
                    <div className="pod-ep-actions-left">
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label="Save episode"
                        onClick={() => showToast(`Saved "${ep.title}" to Your Episodes`)}
                      >
                        <PlusIcon size={18} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label="Download episode"
                        onClick={() => queueOfflineDownload(ep.title, 'episode')}
                      >
                        <DownloadIcon size={18} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label="Share episode"
                        onClick={() => setActiveModal('social-hub')}
                      >
                        <ShareIcon size={17} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label="Inspect transcript and poll"
                        onClick={() => {
                          setActiveEpisodeId(ep.id);
                          setShowInteractivePanel(true);
                        }}
                      >
                        <MoreDotsIcon size={17} />
                      </button>
                    </div>

                    <button
                      type="button"
                      className="ep-play-circle"
                      aria-label={epPlaying ? 'Pause episode' : 'Play episode'}
                      onClick={() => handleToggleEpisodePlay(ep.id, ep.title)}
                    >
                      {epPlaying ? <PauseIcon size={17} /> : <PlayIcon size={17} />}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {activeTab === 'About' && (
          <div className="pod-about-box">
            <h3>About {podcastShow.title}</h3>
            <p>{podcastShow.about}</p>
            <div className="chip-row">
              {podcastShow.categories.map((cat) => (
                <span key={cat} className="pill-btn">
                  {cat}
                </span>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'More like this' && (
          <div className="pod-similar-grid">
            {podcastShow.similarShows.map((show) => (
              <div key={show.id} className="pod-similar-card">
                <CoverArt cover={show.cover} size={72} />
                <div className="pod-similar-title">{show.title}</div>
                <div className="pod-similar-pub">{show.publisher}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      <BottomNav activeScreen="podcast-detail" onNavigate={setActiveScreen} onOpenModal={setActiveModal} />
    </div>
  );
}

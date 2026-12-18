'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  ARTISTS,
  AUDIO_DEVICES,
  AUDIOBOOKS,
  BLEND_GROUPS,
  FRIEND_ACTIVITY,
  INITIAL_JAM_SESSION,
  INITIAL_MESSAGES,
  INITIAL_OFFLINE_DOWNLOADS,
  INITIAL_USER,
  LIVE_EVENTS,
  PLAYLISTS_AND_ALBUMS,
  PODCAST_SHOW,
  THIRD_PARTY_INTEGRATIONS,
  TRACKS,
} from '@/data/mockCatalog';
import { aiService } from '@/services/aiService';
import { audioEngine, EQ_PRESETS } from '@/services/audioEngine';
import { triggerThirdPartyAction } from '@/services/integrationService';
import { realtimeService } from '@/services/realtimeService';
import type {
  AiDjNarration,
  ArtistProfile,
  AudiobookItem,
  AudioDevice,
  AudioQualityPreset,
  BlendGroup,
  DirectMessage,
  EqPresetId,
  EqSettings,
  FriendActivityItem,
  JamSession,
  LiveEventItem,
  ModalId,
  OfflineDownloadItem,
  PlaybackSettings,
  PlaylistOrAlbum,
  PodcastShow,
  ScreenId,
  SleepTimerMode,
  SubscriptionTier,
  ThirdPartyIntegration,
  Track,
  TrackMixConfig,
  UserProfile,
} from '@/types/music';

export type DesktopViewMode = 'responsive' | 'showcase-6';

interface PlayerContextValue {
  // User & Tier
  user: UserProfile;
  setSubscriptionTier: (tier: SubscriptionTier) => void;

  // Navigation & Layout
  activeScreen: ScreenId;
  setActiveScreen: (screen: ScreenId) => void;
  activeModal: ModalId;
  setActiveModal: (modal: ModalId) => void;
  viewMode: DesktopViewMode;
  setViewMode: (mode: DesktopViewMode) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;

  // Catalog & Library
  tracks: Track[];
  playlists: PlaylistOrAlbum[];
  selectedPlaylistId: string;
  setSelectedPlaylistId: (id: string) => void;
  openPlaylist: (id: string) => void;
  likedTrackIds: string[];
  toggleLikeTrack: (trackId: string) => void;
  toggleSavePlaylist: (playlistId: string) => void;
  excludedTrackIds: string[];
  toggleExcludeTrackFromTaste: (trackId: string) => void;
  excludedPlaylistIds: string[];
  toggleExcludePlaylistFromTaste: (playlistId: string) => void;
  updateTrackMix: (trackId: string, mix: Partial<TrackMixConfig>) => void;

  // Playback Core
  currentTrack: Track;
  isPlaying: boolean;
  positionSec: number;
  playTrack: (trackId: string, contextLabel?: string) => void;
  togglePlayPause: () => void;
  seekTo: (sec: number) => void;
  nextTrack: () => void;
  prevTrack: () => void;
  playbackContextLabel: string;
  playbackContextTitle: string;

  // Audio Quality, EQ, Sleep Timer, Connect, Offline
  playbackSettings: PlaybackSettings;
  setAudioQuality: (quality: AudioQualityPreset) => void;
  setCrossfadeSec: (sec: number) => void;
  toggleGapless: () => void;
  toggleExclusiveMode: () => void;
  toggleSmartShuffle: () => void;
  togglePrivateSession: () => void;
  setSleepTimer: (mode: SleepTimerMode, customMinutes?: number) => void;
  eqSettings: EqSettings;
  setEqPreset: (preset: EqPresetId) => void;
  setEqBand: (index: number, db: number) => void;
  setBassTreble: (bassDb: number, trebleDb: number) => void;
  toggleEqEnabled: () => void;
  toggleVolumeNormalization: () => void;
  devices: AudioDevice[];
  activeDevice: AudioDevice;
  selectDevice: (deviceId: string) => void;
  offlineDownloads: OfflineDownloadItem[];
  queueOfflineDownload: (title: string, kind: OfflineDownloadItem['kind']) => void;
  removeOfflineDownload: (id: string) => void;

  // AI DJ & Prompt-to-Playlist
  aiDjActive: boolean;
  aiDjNarration: AiDjNarration | null;
  toggleAiDj: () => void;
  triggerAiDjNextDrop: (mood?: string) => Promise<void>;
  generateAiPlaylist: (prompt: string, inputMode: 'text' | 'voice') => Promise<PlaylistOrAlbum>;

  // Search & Browse
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  artists: ArtistProfile[];
  toggleFollowArtist: (artistId: string) => void;

  // Podcast & Video Episode
  podcastShow: PodcastShow;
  activeEpisodeId: string;
  setActiveEpisodeId: (id: string) => void;
  toggleFollowPodcast: () => void;
  togglePodcastNotifications: () => void;
  voteEpisodePoll: (episodeId: string, optionId: string) => void;
  addEpisodeComment: (episodeId: string, text: string) => void;

  // Social: Jam, Blend, Messages, Friend Activity
  jamSession: JamSession;
  toggleJamActive: () => void;
  joinJamByCode: (code: string) => Promise<void>;
  addTrackToJamQueue: (trackId: string) => Promise<void>;
  blends: BlendGroup[];
  recomputeBlendScore: (groupId: string) => Promise<void>;
  messages: DirectMessage[];
  sendMessage: (text: string, sharedTrackId?: string) => Promise<void>;
  friendActivity: FriendActivityItem[];

  // Ecosystem: Audiobooks, Events, Integrations
  audiobooks: AudiobookItem[];
  liveEvents: LiveEventItem[];
  integrations: ThirdPartyIntegration[];
  toggleIntegrationConnection: (id: ThirdPartyIntegration['id']) => void;
  runIntegrationAction: (id: ThirdPartyIntegration['id']) => string;
}

const PlayerContext = createContext<PlayerContextValue | null>(null);

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile>(INITIAL_USER);
  const [activeScreen, setActiveScreen] = useState<ScreenId>('now-playing');
  const [activeModal, setActiveModal] = useState<ModalId>(null);
  const [viewMode, setViewMode] = useState<DesktopViewMode>('responsive');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [tracks, setTracks] = useState<Track[]>(TRACKS);
  const [playlists, setPlaylists] = useState<PlaylistOrAlbum[]>(PLAYLISTS_AND_ALBUMS);
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string>('pl-album-01');
  const [likedTrackIds, setLikedTrackIds] = useState<string[]>(['trk-01', 'trk-02', 'trk-04']);
  const [excludedTrackIds, setExcludedTrackIds] = useState<string[]>([]);
  const [excludedPlaylistIds, setExcludedPlaylistIds] = useState<string[]>([]);

  const [currentTrackId, setCurrentTrackId] = useState<string>('trk-01');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [positionSec, setPositionSec] = useState<number>(6);
  const [playbackContextLabel, setPlaybackContextLabel] = useState<string>('PLAYING FROM YOUR LIBRARY');
  const [playbackContextTitle, setPlaybackContextTitle] = useState<string>('Liked Songs');

  const [playbackSettings, setPlaybackSettings] = useState<PlaybackSettings>({
    quality: 'lossless-flac-24-44',
    crossfadeSec: 4,
    gaplessPlayback: true,
    exclusiveMode: false,
    selectedDacName: 'FiiO K7 USB-C Reference DAC',
    smartShuffle: true,
    privateSession: false,
    sleepTimerMode: 'off',
    sleepTimerRemainingSec: 0,
  });

  const [eqSettings, setEqSettings] = useState<EqSettings>({
    enabled: true,
    preset: 'electronic',
    bands: EQ_PRESETS.electronic,
    bassBoostDb: 2,
    trebleBoostDb: 1,
    volumeNormalization: true,
  });

  const [devices, setDevices] = useState<AudioDevice[]>(AUDIO_DEVICES);
  const [offlineDownloads, setOfflineDownloads] = useState<OfflineDownloadItem[]>(INITIAL_OFFLINE_DOWNLOADS);

  const [aiDjActive, setAiDjActive] = useState<boolean>(false);
  const [aiDjNarration, setAiDjNarration] = useState<AiDjNarration | null>(null);

  const [searchQuery, setSearchQuery] = useState<string>('Nadia');
  const [artists, setArtists] = useState<ArtistProfile[]>(ARTISTS);

  const [podcastShow, setPodcastShow] = useState<PodcastShow>(PODCAST_SHOW);
  const [activeEpisodeId, setActiveEpisodeId] = useState<string>('ep-01');

  const [jamSession, setJamSession] = useState<JamSession>(INITIAL_JAM_SESSION);
  const [blends, setBlends] = useState<BlendGroup[]>(BLEND_GROUPS);
  const [messages, setMessages] = useState<DirectMessage[]>(INITIAL_MESSAGES);
  const [friendActivity] = useState<FriendActivityItem[]>(FRIEND_ACTIVITY);

  const [audiobooks] = useState<AudiobookItem[]>(AUDIOBOOKS);
  const [liveEvents] = useState<LiveEventItem[]>(LIVE_EVENTS);
  const [integrations, setIntegrations] = useState<ThirdPartyIntegration[]>(THIRD_PARTY_INTEGRATIONS);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  const currentTrack = useMemo(
    () => tracks.find((t) => t.id === currentTrackId) ?? tracks[0],
    [tracks, currentTrackId]
  );

  const activeDevice = useMemo(
    () => devices.find((d) => d.isActive) ?? devices[0],
    [devices]
  );

  // Sync Web Audio Engine whenever play state or EQ changes
  useEffect(() => {
    if (isPlaying) {
      audioEngine.startSynthPreview(currentTrack, eqSettings, Math.min(2, playbackSettings.crossfadeSec * 0.3));
    } else {
      audioEngine.stopSynthPreview();
    }
    return () => {
      audioEngine.stopSynthPreview();
    };
  }, [isPlaying, currentTrack, playbackSettings.crossfadeSec]);

  useEffect(() => {
    audioEngine.applyEq(eqSettings);
  }, [eqSettings]);

  // Playback progress & Sleep timer tick
  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setPositionSec((prev) => {
        if (prev + 1 >= currentTrack.durationSec) {
          if (playbackSettings.sleepTimerMode === 'end-of-track') {
            setIsPlaying(false);
            setPlaybackSettings((s) => ({ ...s, sleepTimerMode: 'off', sleepTimerRemainingSec: 0 }));
            showToast('Sleep timer stopped playback at end of track');
            return 0;
          }
          const idx = tracks.findIndex((t) => t.id === currentTrack.id);
          const next = tracks[(idx + 1) % tracks.length];
          setCurrentTrackId(next.id);
          return 0;
        }
        return prev + 1;
      });

      setPlaybackSettings((s) => {
        if (s.sleepTimerMode === 'off' || s.sleepTimerMode === 'end-of-track') return s;
        if (s.sleepTimerRemainingSec <= 1) {
          setIsPlaying(false);
          showToast('Sleep timer finished — playback paused');
          return { ...s, sleepTimerMode: 'off', sleepTimerRemainingSec: 0 };
        }
        return { ...s, sleepTimerRemainingSec: s.sleepTimerRemainingSec - 1 };
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isPlaying, currentTrack, tracks, playbackSettings.sleepTimerMode, showToast]);

  // Simulate progressive offline downloads
  useEffect(() => {
    const hasDownloading = offlineDownloads.some((d) => d.status === 'downloading');
    if (!hasDownloading) return;
    const timer = window.setInterval(() => {
      setOfflineDownloads((prev) =>
        prev.map((item) => {
          if (item.status !== 'downloading') return item;
          const nextPct = Math.min(100, item.progressPct + 8);
          return {
            ...item,
            progressPct: nextPct,
            status: nextPct >= 100 ? 'downloaded' : 'downloading',
          };
        })
      );
    }, 1500);
    return () => window.clearInterval(timer);
  }, [offlineDownloads]);

  const setSubscriptionTier = useCallback(
    (tier: SubscriptionTier) => {
      setUser((prev) => ({ ...prev, tier }));
      if (tier !== 'Premium Platinum' && playbackSettings.quality === 'lossless-flac-24-44') {
        setPlaybackSettings((s) => ({ ...s, quality: tier === 'Free' ? 'normal-160' : 'high-320', exclusiveMode: false }));
      }
      showToast(`Switched plan preview to ${tier}`);
    },
    [playbackSettings.quality, showToast]
  );

  const openPlaylist = useCallback((id: string) => {
    setSelectedPlaylistId(id);
    setActiveScreen('playlist-detail');
  }, []);

  const playTrack = useCallback((trackId: string, contextTitle?: string) => {
    setCurrentTrackId(trackId);
    setPositionSec(0);
    setIsPlaying(true);
    if (contextTitle) {
      setPlaybackContextLabel('PLAYING FROM');
      setPlaybackContextTitle(contextTitle);
    }
  }, []);

  const togglePlayPause = useCallback(() => {
    setIsPlaying((p) => !p);
  }, []);

  const seekTo = useCallback((sec: number) => {
    setPositionSec(Math.max(0, Math.min(sec, currentTrack.durationSec)));
  }, [currentTrack.durationSec]);

  const nextTrack = useCallback(() => {
    const idx = tracks.findIndex((t) => t.id === currentTrack.id);
    const step = playbackSettings.smartShuffle ? 2 : 1;
    const next = tracks[(idx + step) % tracks.length];
    setCurrentTrackId(next.id);
    setPositionSec(0);
    setIsPlaying(true);
  }, [tracks, currentTrack.id, playbackSettings.smartShuffle]);

  const prevTrack = useCallback(() => {
    if (positionSec > 5) {
      setPositionSec(0);
      return;
    }
    const idx = tracks.findIndex((t) => t.id === currentTrack.id);
    const prev = tracks[(idx - 1 + tracks.length) % tracks.length];
    setCurrentTrackId(prev.id);
    setPositionSec(0);
    setIsPlaying(true);
  }, [tracks, currentTrack.id, positionSec]);

  const toggleLikeTrack = useCallback(
    (trackId: string) => {
      setLikedTrackIds((prev) => {
        const exists = prev.includes(trackId);
        showToast(exists ? 'Removed from Liked Songs' : 'Added to Liked Songs');
        return exists ? prev.filter((id) => id !== trackId) : [...prev, trackId];
      });
    },
    [showToast]
  );

  const toggleSavePlaylist = useCallback(
    (playlistId: string) => {
      setPlaylists((prev) =>
        prev.map((pl) => {
          if (pl.id !== playlistId) return pl;
          const nextSaved = !pl.isSaved;
          showToast(nextSaved ? `Saved "${pl.title}" to Your Library` : `Removed "${pl.title}" from Library`);
          return { ...pl, isSaved: nextSaved };
        })
      );
    },
    [showToast]
  );

  const toggleExcludeTrackFromTaste = useCallback(
    (trackId: string) => {
      setExcludedTrackIds((prev) => {
        const exists = prev.includes(trackId);
        showToast(exists ? 'Included track back in Taste Profile' : 'Excluded track from Taste Profile & recommendations');
        return exists ? prev.filter((id) => id !== trackId) : [...prev, trackId];
      });
    },
    [showToast]
  );

  const toggleExcludePlaylistFromTaste = useCallback(
    (playlistId: string) => {
      setExcludedPlaylistIds((prev) => {
        const exists = prev.includes(playlistId);
        showToast(exists ? 'Playlist re-enabled in Taste Profile' : 'Excluded playlist from Taste Profile');
        return exists ? prev.filter((id) => id !== playlistId) : [...prev, playlistId];
      });
    },
    [showToast]
  );

  const updateTrackMix = useCallback(
    (trackId: string, mix: Partial<TrackMixConfig>) => {
      setTracks((prev) =>
        prev.map((t) => (t.id === trackId ? { ...t, mix: { ...t.mix, ...mix } } : t))
      );
      showToast('Updated Mix BPM / transition parameters');
    },
    [showToast]
  );

  const setAudioQuality = useCallback(
    (quality: AudioQualityPreset) => {
      if (quality === 'lossless-flac-24-44' && user.tier !== 'Premium Platinum') {
        showToast('Lossless FLAC 24-bit/44.1kHz requires Premium Platinum');
        return;
      }
      setPlaybackSettings((s) => ({ ...s, quality }));
      showToast(
        quality === 'lossless-flac-24-44'
          ? 'Audio quality set to Lossless FLAC (24-bit/44.1 kHz)'
          : `Audio quality updated (${quality})`
      );
    },
    [user.tier, showToast]
  );

  const setCrossfadeSec = useCallback((sec: number) => {
    setPlaybackSettings((s) => ({ ...s, crossfadeSec: sec }));
  }, []);

  const toggleGapless = useCallback(() => {
    setPlaybackSettings((s) => ({ ...s, gaplessPlayback: !s.gaplessPlayback }));
  }, []);

  const toggleExclusiveMode = useCallback(() => {
    if (user.tier !== 'Premium Platinum') {
      showToast('Exclusive USB DAC mode requires Premium Platinum');
      return;
    }
    setPlaybackSettings((s) => {
      const next = !s.exclusiveMode;
      showToast(next ? `Exclusive DAC Mode active (${s.selectedDacName})` : 'Exclusive DAC Mode disabled');
      return { ...s, exclusiveMode: next };
    });
  }, [user.tier, showToast]);

  const toggleSmartShuffle = useCallback(() => {
    setPlaybackSettings((s) => {
      const next = !s.smartShuffle;
      showToast(next ? 'Smart Shuffle enabled on queue' : 'Standard order active');
      return { ...s, smartShuffle: next };
    });
  }, [showToast]);

  const togglePrivateSession = useCallback(() => {
    setPlaybackSettings((s) => {
      const next = !s.privateSession;
      showToast(next ? 'Private Session ON — activity hidden from friends' : 'Private Session OFF');
      return { ...s, privateSession: next };
    });
  }, [showToast]);

  const setSleepTimer = useCallback(
    (mode: SleepTimerMode, customMinutes = 20) => {
      const secondsMap: Record<SleepTimerMode, number> = {
        off: 0,
        '15m': 15 * 60,
        '30m': 30 * 60,
        '45m': 45 * 60,
        'end-of-track': 0,
        custom: Math.max(1, customMinutes) * 60,
      };
      setPlaybackSettings((s) => ({
        ...s,
        sleepTimerMode: mode,
        sleepTimerRemainingSec: secondsMap[mode],
      }));
      showToast(mode === 'off' ? 'Sleep Timer turned off' : `Sleep Timer set: ${mode}`);
    },
    [showToast]
  );

  const setEqPreset = useCallback((preset: EqPresetId) => {
    if (preset === 'custom') {
      setEqSettings((prev) => ({ ...prev, preset: 'custom' }));
      return;
    }
    setEqSettings((prev) => ({
      ...prev,
      enabled: true,
      preset,
      bands: [...EQ_PRESETS[preset]],
    }));
  }, []);

  const setEqBand = useCallback((index: number, db: number) => {
    setEqSettings((prev) => {
      const nextBands = [...prev.bands] as [number, number, number, number, number];
      nextBands[index] = db;
      return { ...prev, enabled: true, preset: 'custom', bands: nextBands };
    });
  }, []);

  const setBassTreble = useCallback((bassBoostDb: number, trebleBoostDb: number) => {
    setEqSettings((prev) => ({ ...prev, bassBoostDb, trebleBoostDb }));
  }, []);

  const toggleEqEnabled = useCallback(() => {
    setEqSettings((prev) => ({ ...prev, enabled: !prev.enabled }));
  }, []);

  const toggleVolumeNormalization = useCallback(() => {
    setEqSettings((prev) => ({ ...prev, volumeNormalization: !prev.volumeNormalization }));
  }, []);

  const selectDevice = useCallback(
    (deviceId: string) => {
      const target = devices.find((d) => d.id === deviceId);
      setDevices((prev) => prev.map((d) => ({ ...d, isActive: d.id === deviceId })));
      void realtimeService.transferPlayback(deviceId, currentTrack.id, positionSec);
      if (target) {
        if (target.supportsExclusiveDac) {
          setPlaybackSettings((s) => ({ ...s, selectedDacName: target.name }));
        }
        showToast(`Listening on ${target.name}`);
      }
    },
    [devices, currentTrack.id, positionSec, showToast]
  );

  const queueOfflineDownload = useCallback(
    (title: string, kind: OfflineDownloadItem['kind']) => {
      if (user.tier === 'Free') {
        showToast('Offline Downloads are available on Paid Premium / Platinum plans');
        return;
      }
      const item: OfflineDownloadItem = {
        id: `dl-${Date.now()}`,
        title,
        kind,
        status: 'downloading',
        progressPct: 12,
        sizeMb: kind === 'episode' ? 145 : 320,
        qualityLabel: user.tier === 'Premium Platinum' ? 'FLAC 24-bit' : 'OGG 320 kbps',
      };
      setOfflineDownloads((prev) => [item, ...prev]);
      showToast(`Downloading "${title}" for offline playback`);
    },
    [user.tier, showToast]
  );

  const removeOfflineDownload = useCallback(
    (id: string) => {
      setOfflineDownloads((prev) => prev.filter((item) => item.id !== id));
      showToast('Removed offline download from storage');
    },
    [showToast]
  );

  const triggerAiDjNextDrop = useCallback(
    async (mood = 'Nocturnal Focus') => {
      const idx = tracks.findIndex((t) => t.id === currentTrack.id);
      const next = tracks[(idx + 1) % tracks.length];
      const narration = await aiService.generateAiDjSegment(currentTrack, next, mood);
      setAiDjActive(true);
      setAiDjNarration(narration);
      setCurrentTrackId(next.id);
      setPositionSec(0);
      setIsPlaying(true);
      showToast(`AI DJ X queued "${next.title}"`);
    },
    [tracks, currentTrack, showToast]
  );

  const toggleAiDj = useCallback(() => {
    setAiDjActive((prev) => {
      const next = !prev;
      if (next && !aiDjNarration) {
        void triggerAiDjNextDrop('Emerald Night');
      } else {
        showToast(next ? 'AI DJ activated' : 'AI DJ paused');
      }
      return next;
    });
  }, [aiDjNarration, triggerAiDjNextDrop, showToast]);

  const generateAiPlaylist = useCallback(
    async (prompt: string, inputMode: 'text' | 'voice') => {
      const created = await aiService.generatePlaylistFromPrompt({
        prompt,
        inputMode,
        targetLength: 4,
        excludedTrackIds,
        preferLossless: user.tier === 'Premium Platinum',
      });
      setPlaylists((prev) => [created, ...prev]);
      setSelectedPlaylistId(created.id);
      showToast(`Created AI Playlist: ${created.title}`);
      return created;
    },
    [excludedTrackIds, user.tier, showToast]
  );

  const toggleFollowArtist = useCallback((artistId: string) => {
    setArtists((prev) =>
      prev.map((a) => (a.id === artistId ? { ...a, isFollowing: !a.isFollowing } : a))
    );
  }, []);

  const toggleFollowPodcast = useCallback(() => {
    setPodcastShow((prev) => {
      const next = !prev.isFollowing;
      showToast(next ? `Following ${prev.title}` : `Unfollowed ${prev.title}`);
      return { ...prev, isFollowing: next };
    });
  }, [showToast]);

  const togglePodcastNotifications = useCallback(() => {
    setPodcastShow((prev) => {
      const next = !prev.notificationsEnabled;
      showToast(next ? 'New episode alerts enabled' : 'Episode alerts muted');
      return { ...prev, notificationsEnabled: next };
    });
  }, [showToast]);

  const voteEpisodePoll = useCallback(
    (episodeId: string, optionId: string) => {
      setPodcastShow((prev) => ({
        ...prev,
        episodes: prev.episodes.map((ep) => {
          if (ep.id !== episodeId || !ep.poll) return ep;
          const alreadyVoted = ep.poll.votedOptionId;
          return {
            ...ep,
            poll: {
              ...ep.poll,
              votedOptionId: optionId,
              options: ep.poll.options.map((opt) => {
                if (opt.id === optionId && alreadyVoted !== optionId) {
                  return { ...opt, votes: opt.votes + 1 };
                }
                if (opt.id === alreadyVoted && alreadyVoted !== optionId) {
                  return { ...opt, votes: Math.max(0, opt.votes - 1) };
                }
                return opt;
              }),
            },
          };
        }),
      }));
      showToast('Vote recorded on episode poll');
    },
    [showToast]
  );

  const addEpisodeComment = useCallback(
    (episodeId: string, text: string) => {
      const clean = text.trim();
      if (!clean) return;
      setPodcastShow((prev) => ({
        ...prev,
        episodes: prev.episodes.map((ep) =>
          ep.id !== episodeId
            ? ep
            : {
                ...ep,
                comments: [
                  {
                    id: `cm-${Date.now()}`,
                    author: user.name,
                    initials: user.initials,
                    timestamp: 'Just now',
                    text: clean,
                    likes: 1,
                  },
                  ...ep.comments,
                ],
              }
        ),
      }));
      showToast('Comment posted to episode');
    },
    [user.name, user.initials, showToast]
  );

  const toggleJamActive = useCallback(() => {
    setJamSession((prev) => {
      const next = !prev.active;
      showToast(next ? `Jam started • Code ${prev.code}` : 'Jam session ended');
      return { ...prev, active: next };
    });
  }, [showToast]);

  const joinJamByCode = useCallback(
    async (code: string) => {
      const session = await realtimeService.joinJam(code);
      setJamSession(session);
      showToast(`Joined Jam ${session.code}`);
    },
    [showToast]
  );

  const addTrackToJamQueue = useCallback(
    async (trackId: string) => {
      await realtimeService.pushJamTrack(jamSession.code, trackId);
      setJamSession((prev) => ({
        ...prev,
        sharedQueueTrackIds: [...prev.sharedQueueTrackIds, trackId],
      }));
      const track = tracks.find((t) => t.id === trackId);
      showToast(`Added "${track?.title ?? 'track'}" to Jam queue`);
    },
    [jamSession.code, tracks, showToast]
  );

  const recomputeBlendScore = useCallback(
    async (groupId: string) => {
      const group = blends.find((b) => b.id === groupId);
      if (!group) return;
      const updated = await aiService.recomputeBlend(
        groupId,
        group.members.map((m) => m.id)
      );
      setBlends((prev) => prev.map((b) => (b.id === groupId ? updated : b)));
      showToast(`Refreshed Blend (${updated.matchScorePct}% match)`);
    },
    [blends, showToast]
  );

  const sendMessage = useCallback(
    async (text: string, sharedTrackId?: string) => {
      const clean = text.trim();
      if (!clean && !sharedTrackId) return;
      const msg = await realtimeService.sendDirectMessage(
        'dm-squad',
        clean || 'Check out this track!',
        sharedTrackId
      );
      setMessages((prev) => [...prev, msg]);
    },
    []
  );

  const toggleIntegrationConnection = useCallback(
    (id: ThirdPartyIntegration['id']) => {
      setIntegrations((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                connected: !item.connected,
                statusText: !item.connected ? 'Connected & synced' : 'Disconnected',
              }
            : item
        )
      );
    },
    []
  );

  const runIntegrationAction = useCallback(
    (id: ThirdPartyIntegration['id']) => {
      const target = integrations.find((i) => i.id === id);
      if (!target) return '';
      const result = triggerThirdPartyAction(target, currentTrack, jamSession.code);
      showToast(result.summary);
      return result.payloadPreview;
    },
    [integrations, currentTrack, jamSession.code, showToast]
  );

  const value: PlayerContextValue = {
    user,
    setSubscriptionTier,
    activeScreen,
    setActiveScreen,
    activeModal,
    setActiveModal,
    viewMode,
    setViewMode,
    toastMessage,
    showToast,
    tracks,
    playlists,
    selectedPlaylistId,
    setSelectedPlaylistId,
    openPlaylist,
    likedTrackIds,
    toggleLikeTrack,
    toggleSavePlaylist,
    excludedTrackIds,
    toggleExcludeTrackFromTaste,
    excludedPlaylistIds,
    toggleExcludePlaylistFromTaste,
    updateTrackMix,
    currentTrack,
    isPlaying,
    positionSec,
    playTrack,
    togglePlayPause,
    seekTo,
    nextTrack,
    prevTrack,
    playbackContextLabel,
    playbackContextTitle,
    playbackSettings,
    setAudioQuality,
    setCrossfadeSec,
    toggleGapless,
    toggleExclusiveMode,
    toggleSmartShuffle,
    togglePrivateSession,
    setSleepTimer,
    eqSettings,
    setEqPreset,
    setEqBand,
    setBassTreble,
    toggleEqEnabled,
    toggleVolumeNormalization,
    devices,
    activeDevice,
    selectDevice,
    offlineDownloads,
    queueOfflineDownload,
    removeOfflineDownload,
    aiDjActive,
    aiDjNarration,
    toggleAiDj,
    triggerAiDjNextDrop,
    generateAiPlaylist,
    searchQuery,
    setSearchQuery,
    artists,
    toggleFollowArtist,
    podcastShow,
    activeEpisodeId,
    setActiveEpisodeId,
    toggleFollowPodcast,
    togglePodcastNotifications,
    voteEpisodePoll,
    addEpisodeComment,
    jamSession,
    toggleJamActive,
    joinJamByCode,
    addTrackToJamQueue,
    blends,
    recomputeBlendScore,
    messages,
    sendMessage,
    friendActivity,
    audiobooks,
    liveEvents,
    integrations,
    toggleIntegrationConnection,
    runIntegrationAction,
  };

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}

export function usePlayer(): PlayerContextValue {
  const ctx = useContext(PlayerContext);
  if (!ctx) {
    throw new Error('usePlayer must be used inside PlayerProvider');
  }
  return ctx;
}

export type SubscriptionTier = 'Free' | 'Premium Individual' | 'Premium Platinum';

export type ScreenId =
  | 'now-playing'
  | 'playlist-detail'
  | 'podcast-detail'
  | 'library'
  | 'search-results'
  | 'browse-all';

export type ModalId =
  | null
  | 'lyrics-share'
  | 'audio-quality'
  | 'connect-device'
  | 'ai-hub'
  | 'social-hub'
  | 'wrapped'
  | 'ecosystem'
  | 'create-menu';

export type AudioQualityPreset =
  | 'low-96'
  | 'normal-160'
  | 'high-320'
  | 'lossless-flac-24-44';

export type EqPresetId =
  | 'flat'
  | 'bass-boost'
  | 'vocal-clarity'
  | 'electronic'
  | 'acoustic'
  | 'custom';

export type SleepTimerMode =
  | 'off'
  | '15m'
  | '30m'
  | '45m'
  | 'end-of-track'
  | 'custom';

export interface LyricLine {
  timeSec: number;
  text: string;
}

export interface CoverStyle {
  primary: string;
  secondary: string;
  accent: string;
  glyph: string;
  label?: string;
}

export interface TrackMixConfig {
  bpm: number;
  musicalKey: string;
  fadeInSec: number;
  fadeOutSec: number;
  transitionType: 'beatmatch' | 'crossfade' | 'cut' | 'echo-out';
}

export interface Track {
  id: string;
  title: string;
  artist: string;
  artistId: string;
  album: string;
  albumId: string;
  durationSec: number;
  explicit: boolean;
  isLosslessAvailable: boolean;
  sampleRateKhz: number;
  bitDepth: number;
  codec: 'FLAC' | 'OGG' | 'AAC';
  hasMusicVideo: boolean;
  musicVideoRegionAllowed: boolean;
  cover: CoverStyle;
  synthFreqHz: number;
  chordHz: number[];
  lyrics: LyricLine[];
  mix: TrackMixConfig;
  plays: number;
  releaseYear: number;
}

export interface Contributor {
  id: string;
  name: string;
  initials: string;
  addedCount: number;
  lastActive: string;
  role: 'owner' | 'editor';
}

export interface PlaylistOrAlbum {
  id: string;
  kind: 'playlist' | 'album' | 'curated';
  curatedType?: 'discover-weekly' | 'release-radar' | 'daily-mix' | 'daylist';
  title: string;
  subtitle: string;
  ownerName: string;
  ownerInitials: string;
  year: number;
  description: string;
  cover: CoverStyle;
  trackIds: string[];
  isSaved: boolean;
  isCollaborative: boolean;
  contributors: Contributor[];
  daylistMoodWindow?: string;
}

export interface TranscriptSegment {
  timeSec: number;
  speaker: string;
  text: string;
}

export interface EpisodeComment {
  id: string;
  author: string;
  initials: string;
  timestamp: string;
  text: string;
  likes: number;
}

export interface EpisodePollOption {
  id: string;
  label: string;
  votes: number;
}

export interface EpisodePoll {
  id: string;
  question: string;
  closesAt: string;
  options: EpisodePollOption[];
  votedOptionId?: string;
}

export interface PodcastEpisode {
  id: string;
  title: string;
  description: string;
  publishedLabel: string;
  durationSec: number;
  durationLabel: string;
  isTrailer?: boolean;
  isVideoEpisode: boolean;
  isDownloaded?: boolean;
  cover: CoverStyle;
  transcript: TranscriptSegment[];
  comments: EpisodeComment[];
  poll?: EpisodePoll;
}

export interface PodcastShow {
  id: string;
  title: string;
  publisher: string;
  rating: number;
  ratingCountLabel: string;
  categories: string[];
  about: string;
  isFollowing: boolean;
  notificationsEnabled: boolean;
  cover: CoverStyle;
  trailerEpisodeId: string;
  episodes: PodcastEpisode[];
  similarShows: { id: string; title: string; publisher: string; cover: CoverStyle }[];
}

export interface LibraryQuickItem {
  id: string;
  title: string;
  subtitle: string;
  category: 'Music' | 'Podcasts' | 'Audiobooks';
  shape: 'square' | 'circle';
  cover: CoverStyle;
  targetScreen: ScreenId;
  targetPlaylistId?: string;
  targetShowId?: string;
}

export interface BrowseCategory {
  id: string;
  name: string;
  gradient: string;
  accentBorder: string;
  filterTag: string;
}

export interface ArtistProfile {
  id: string;
  name: string;
  verified: boolean;
  monthlyListeners: string;
  isFollowing: boolean;
  genres: string[];
  cover: CoverStyle;
}

export interface AudioDevice {
  id: string;
  name: string;
  type: 'phone' | 'laptop' | 'smart-tv' | 'console' | 'speaker' | 'usb-dac';
  isActive: boolean;
  supportsLossless: boolean;
  supportsExclusiveDac: boolean;
  codecLabel: string;
  batteryPct?: number;
}

export interface EqSettings {
  enabled: boolean;
  preset: EqPresetId;
  /** 5-band gain in dB (-12 to +12): 60Hz, 230Hz, 910Hz, 3.6kHz, 14kHz */
  bands: [number, number, number, number, number];
  bassBoostDb: number;
  trebleBoostDb: number;
  volumeNormalization: boolean;
}

export interface PlaybackSettings {
  quality: AudioQualityPreset;
  crossfadeSec: number;
  gaplessPlayback: boolean;
  exclusiveMode: boolean;
  selectedDacName: string;
  smartShuffle: boolean;
  privateSession: boolean;
  sleepTimerMode: SleepTimerMode;
  sleepTimerRemainingSec: number;
}

export interface OfflineDownloadItem {
  id: string;
  title: string;
  kind: 'playlist' | 'album' | 'episode';
  status: 'downloaded' | 'downloading' | 'queued';
  progressPct: number;
  sizeMb: number;
  qualityLabel: string;
}

export interface AiDjNarration {
  id: string;
  segmentLabel: string;
  script: string;
  nextTrackId: string;
  moodTag: string;
  createdAt: string;
}

export interface JamParticipant {
  id: string;
  name: string;
  initials: string;
  isHost: boolean;
  deviceLabel: string;
}

export interface JamSession {
  active: boolean;
  code: string;
  inviteUrl: string;
  hostName: string;
  participants: JamParticipant[];
  sharedQueueTrackIds: string[];
  allowGuestControl: boolean;
}

export interface BlendMember {
  id: string;
  name: string;
  initials: string;
  topGenre: string;
  topArtist: string;
}

export interface BlendGroup {
  id: string;
  title: string;
  matchScorePct: number;
  members: BlendMember[];
  sharedTrackIds: string[];
  tasteInsight: string;
}

export interface DirectMessage {
  id: string;
  senderName: string;
  senderInitials: string;
  isMe: boolean;
  text: string;
  sentAt: string;
  sharedTrackId?: string;
  sharedEpisodeId?: string;
}

export interface FriendActivityItem {
  id: string;
  name: string;
  initials: string;
  trackTitle: string;
  artist: string;
  contextName: string;
  minutesAgo: number;
  isOnline: boolean;
}

export interface AudiobookItem {
  id: string;
  title: string;
  author: string;
  narrator: string;
  durationLabel: string;
  includedHoursRemaining: number;
  requiresPlatinumOrTopUp: boolean;
  regionAvailable: boolean;
  cover: CoverStyle;
}

export interface LiveEventItem {
  id: string;
  artist: string;
  tourName: string;
  venue: string;
  city: string;
  distanceKm: number;
  dateLabel: string;
  priceLabel: string;
  ticketUrl: string;
  cover: CoverStyle;
}

export interface ThirdPartyIntegration {
  id: 'chatgpt' | 'instagram-stories' | 'discord' | 'dj-software';
  name: string;
  category: string;
  description: string;
  connected: boolean;
  statusText: string;
  actionLabel: string;
}

export interface WrappedSummary {
  year: number;
  totalMinutes: number;
  topPercentileLabel: string;
  audioAura: string;
  losslessHours: number;
  topArtists: { name: string; minutes: number }[];
  topSongs: { title: string; artist: string; plays: number }[];
  topGenres: { name: string; sharePct: number }[];
}

export interface UserProfile {
  id: string;
  name: string;
  handle: string;
  initials: string;
  tier: SubscriptionTier;
  region: string;
  storageUsedGb: number;
  storageLimitGb: number;
}

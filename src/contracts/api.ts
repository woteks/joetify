import type {
  AiDjNarration,
  AudioQualityPreset,
  BlendGroup,
  DirectMessage,
  EqSettings,
  JamSession,
  PlaylistOrAlbum,
  Track,
} from '@/types/music';

/**
 * Contract for connecting the UI to a real audio CDN / HLS / DASH / FLAC streaming backend.
 */
export interface StreamManifestRequest {
  trackId: string;
  quality: AudioQualityPreset;
  exclusiveDacMode: boolean;
  deviceId: string;
}

export interface StreamManifestResponse {
  streamUrl: string;
  codec: 'FLAC' | 'OGG_VORBIS' | 'AAC';
  bitDepth: number;
  sampleRateKhz: number;
  bitrateKbps: number;
  drmToken?: string;
  expiresAtIso: string;
}

export interface IAudioStreamingGateway {
  fetchStreamManifest(req: StreamManifestRequest): Promise<StreamManifestResponse>;
  reportPlaybackProgress(trackId: string, positionSec: number, privateSession: boolean): Promise<void>;
  updateRemoteEq(eq: EqSettings): Promise<void>;
}

/**
 * Contract for WebSocket real-time Jam sessions, Connect device handoff, and In-App Messages.
 */
export type RealtimeEvent =
  | { type: 'jam.queue_updated'; session: JamSession }
  | { type: 'jam.participant_joined'; participantName: string }
  | { type: 'messages.received'; message: DirectMessage }
  | { type: 'connect.device_transferred'; deviceId: string };

export interface IRealtimeSocketClient {
  connect(userId: string): Promise<void>;
  disconnect(): void;
  subscribe(listener: (event: RealtimeEvent) => void): () => void;
  joinJam(code: string): Promise<JamSession>;
  pushJamTrack(code: string, trackId: string): Promise<void>;
  sendDirectMessage(threadId: string, text: string, sharedTrackId?: string): Promise<DirectMessage>;
  transferPlayback(targetDeviceId: string, trackId: string, positionSec: number): Promise<void>;
}

/**
 * Contract for AI DJ narration, Prompt-to-Playlist ("Talk to"), and Taste Blend generation.
 */
export interface AiPlaylistPromptRequest {
  prompt: string;
  inputMode: 'text' | 'voice';
  targetLength: number;
  excludedTrackIds: string[];
  preferLossless: boolean;
}

export interface IAiPersonalizationClient {
  generatePlaylistFromPrompt(req: AiPlaylistPromptRequest): Promise<PlaylistOrAlbum>;
  generateAiDjSegment(currentTrack: Track, nextTrack: Track, mood: string): Promise<AiDjNarration>;
  recomputeBlend(groupId: string, memberIds: string[]): Promise<BlendGroup>;
}

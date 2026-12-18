import type { ThirdPartyIntegration, Track } from '@/types/music';

export interface IntegrationActionResult {
  integrationId: ThirdPartyIntegration['id'];
  summary: string;
  payloadPreview: string;
}

export function triggerThirdPartyAction(
  integration: ThirdPartyIntegration,
  currentTrack: Track,
  jamCode: string
): IntegrationActionResult {
  switch (integration.id) {
    case 'chatgpt':
      return {
        integrationId: integration.id,
        summary: 'Exported active queue & taste profile to ChatGPT Music Companion.',
        payloadPreview: JSON.stringify(
          {
            assistant: 'chatgpt-music-v1',
            seedTrack: `${currentTrack.title} - ${currentTrack.artist}`,
            bpm: currentTrack.mix.bpm,
            losslessTier: '24-bit/44.1kHz FLAC',
          },
          null,
          2
        ),
      };
    case 'instagram-stories':
      return {
        integrationId: integration.id,
        summary: 'Generated Emerald Story Card with synced lyric sticker.',
        payloadPreview: `IG Story Share Card\nTrack: ${currentTrack.title} — ${currentTrack.artist}\nLyric: "${currentTrack.lyrics[0]?.text ?? ''}"\nTheme: #1DB954 Emerald Dark`,
      };
    case 'discord':
      return {
        integrationId: integration.id,
        summary: `Broadcasted Rich Presence & Jam invite (${jamCode}) to Discord.`,
        payloadPreview: `Listening to ${currentTrack.title}\nby ${currentTrack.artist}\n[Join Jam: ${jamCode}] • 24-bit FLAC`,
      };
    case 'dj-software':
      return {
        integrationId: integration.id,
        summary: 'Synced BPM, musical key, and cue points to Rekordbox / Serato bridge.',
        payloadPreview: `CUE EXPORT: ${currentTrack.title}\nBPM: ${currentTrack.mix.bpm} | Key: ${currentTrack.mix.musicalKey}\nTransition: ${currentTrack.mix.transitionType} (${currentTrack.mix.fadeOutSec}s)`,
      };
  }
}

import type { AiPlaylistPromptRequest, IAiPersonalizationClient } from '@/contracts/api';
import { BLEND_GROUPS, TRACKS } from '@/data/mockCatalog';
import type { AiDjNarration, BlendGroup, PlaylistOrAlbum, Track } from '@/types/music';

/**
 * AI Personalization service covering AI DJ commentary, Prompt-to-Playlist ("Talk to"),
 * and Blend compatibility scoring.
 */
class MockAiPersonalizationService implements IAiPersonalizationClient {
  public async generatePlaylistFromPrompt(req: AiPlaylistPromptRequest): Promise<PlaylistOrAlbum> {
    const cleanPrompt = req.prompt.trim() || 'Emerald Late Night Focus';
    const lower = cleanPrompt.toLowerCase();

    const eligible = TRACKS.filter((t) => !req.excludedTrackIds.includes(t.id));
    const scored = eligible
      .map((track) => {
        let score = 1;
        if (req.preferLossless && track.isLosslessAvailable) score += 2;
        if (lower.includes('chill') || lower.includes('rain') || lower.includes('acoustic')) {
          if (track.mix.bpm < 110) score += 3;
        }
        if (lower.includes('gym') || lower.includes('energi') || lower.includes('drive') || lower.includes('synth')) {
          if (track.mix.bpm >= 118) score += 3;
        }
        if (lower.includes('jakarta') || lower.includes('indo') || lower.includes('jazz')) {
          if (track.id === 'trk-03') score += 4;
        }
        return { track, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, Math.max(2, Math.min(req.targetLength, eligible.length)));

    return {
      id: `pl-ai-${Date.now()}`,
      kind: 'playlist',
      title: `AI Mix: ${cleanPrompt.slice(0, 34)}`,
      subtitle: `${req.inputMode === 'voice' ? 'Voice' : 'Text'} Prompt • ${scored.length} tracks`,
      ownerName: 'AI Playlist Studio',
      ownerInitials: 'AI',
      year: 2026,
      description: `Generated via "${cleanPrompt}" with beatmatched transitions${req.preferLossless ? ' and 24-bit FLAC priority' : ''}.`,
      cover: {
        primary: '#1DB954',
        secondary: '#062E1B',
        accent: '#86EFAC',
        glyph: 'AI',
        label: 'AI MIX',
      },
      trackIds: scored.map((s) => s.track.id),
      isSaved: true,
      isCollaborative: false,
      contributors: [],
    };
  }

  public async generateAiDjSegment(currentTrack: Track, nextTrack: Track, mood: string): Promise<AiDjNarration> {
    return {
      id: `dj-${Date.now()}`,
      segmentLabel: 'AI DJ X • Live Transition',
      moodTag: mood,
      nextTrackId: nextTrack.id,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      script: `Hey Tariq, kamu baru saja mutar "${currentTrack.title}" di ${currentTrack.mix.bpm} BPM. Sekarang kita geser mulus pakai transisi ${nextTrack.mix.transitionType} ke "${nextTrack.title}" dari ${nextTrack.artist} — pas banget buat vibe ${mood} malam ini.`,
    };
  }

  public async recomputeBlend(groupId: string, memberIds: string[]): Promise<BlendGroup> {
    const base = BLEND_GROUPS.find((g) => g.id === groupId) ?? BLEND_GROUPS[0];
    const clampedScore = Math.min(98, Math.max(68, 72 + memberIds.length * 4));
    return {
      ...base,
      matchScorePct: clampedScore,
    };
  }
}

export const aiService = new MockAiPersonalizationService();

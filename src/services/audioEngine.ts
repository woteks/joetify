import type { IAudioStreamingGateway, StreamManifestRequest, StreamManifestResponse } from '@/contracts/api';
import type { EqPresetId, EqSettings, Track } from '@/types/music';

export const EQ_PRESETS: Record<Exclude<EqPresetId, 'custom'>, [number, number, number, number, number]> = {
  flat: [0, 0, 0, 0, 0],
  'bass-boost': [7, 4, 0, 1, 2],
  'vocal-clarity': [-2, -1, 4, 5, 2],
  electronic: [5, 2, -1, 3, 5],
  acoustic: [2, 1, 2, 3, 2],
};

const EQ_FREQUENCIES = [60, 230, 910, 3600, 14000] as const;

/**
 * Browser Web Audio API engine + AudioStreamingGateway contract implementation.
 * Replace `fetchStreamManifest` with a real signed CDN / FLAC endpoint when connecting to backend.
 */
class WebAudioEngine implements IAudioStreamingGateway {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private filters: BiquadFilterNode[] = [];
  private oscillators: OscillatorNode[] = [];
  private isAudioPlaying = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.08;

      this.compressor = this.ctx.createDynamicsCompressor();
      this.filters = EQ_FREQUENCIES.map((freq, index) => {
        const filter = this.ctx!.createBiquadFilter();
        filter.type = index === 0 ? 'lowshelf' : index === EQ_FREQUENCIES.length - 1 ? 'highshelf' : 'peaking';
        filter.frequency.value = freq;
        filter.Q.value = 1.0;
        filter.gain.value = 0;
        return filter;
      });

      // Chain: filters[0..4] -> compressor -> masterGain -> destination
      for (let i = 0; i < this.filters.length - 1; i++) {
        this.filters[i].connect(this.filters[i + 1]);
      }
      this.filters[this.filters.length - 1].connect(this.compressor);
      this.compressor.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  public startSynthPreview(track: Track, eq: EqSettings, fadeInSec = 0.5): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.filters.length) return;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    this.stopSynthPreview();
    this.applyEq(eq);

    const now = ctx.currentTime;
    if (this.masterGain) {
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(0.001, now);
      this.masterGain.gain.exponentialRampToValueAtTime(0.075, now + Math.max(0.15, Math.min(fadeInSec, 2)));
    }

    const freqs = track.chordHz.length > 0 ? track.chordHz : [track.synthFreqHz];
    this.oscillators = freqs.map((hz, i) => {
      const osc = ctx.createOscillator();
      const voiceGain = ctx.createGain();
      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(hz, now);
      voiceGain.gain.value = 1 / (freqs.length * 1.6);
      osc.connect(voiceGain);
      voiceGain.connect(this.filters[0]);
      osc.start(now);
      return osc;
    });

    this.isAudioPlaying = true;
  }

  public stopSynthPreview(): void {
    if (this.oscillators.length > 0) {
      for (const osc of this.oscillators) {
        try {
          osc.stop();
          osc.disconnect();
        } catch {
          // Ignore already stopped oscillator
        }
      }
      this.oscillators = [];
    }
    this.isAudioPlaying = false;
  }

  public applyEq(eq: EqSettings): void {
    if (!this.filters.length || !this.ctx) return;
    const now = this.ctx.currentTime;
    EQ_FREQUENCIES.forEach((_, idx) => {
      const filter = this.filters[idx];
      if (!filter) return;
      let gainDb = eq.enabled ? eq.bands[idx] : 0;
      if (eq.enabled && idx === 0) gainDb += eq.bassBoostDb;
      if (eq.enabled && idx === 4) gainDb += eq.trebleBoostDb;
      filter.gain.setTargetAtTime(Math.max(-12, Math.min(12, gainDb)), now, 0.05);
    });

    if (this.compressor) {
      this.compressor.threshold.setTargetAtTime(eq.volumeNormalization ? -22 : -4, now, 0.05);
      this.compressor.ratio.setTargetAtTime(eq.volumeNormalization ? 6 : 1.5, now, 0.05);
    }
  }

  public getIsAudioPlaying(): boolean {
    return this.isAudioPlaying;
  }

  public async fetchStreamManifest(req: StreamManifestRequest): Promise<StreamManifestResponse> {
    const isFlac = req.quality === 'lossless-flac-24-44';
    return {
      streamUrl: `https://cdn.stream.mock/audio/${req.trackId}.${isFlac ? 'flac' : 'ogg'}`,
      codec: isFlac ? 'FLAC' : req.quality === 'high-320' ? 'OGG_VORBIS' : 'AAC',
      bitDepth: isFlac ? 24 : 16,
      sampleRateKhz: 44.1,
      bitrateKbps: isFlac ? 1411 : req.quality === 'high-320' ? 320 : 160,
      expiresAtIso: new Date(Date.now() + 3600_000).toISOString(),
    };
  }

  public async reportPlaybackProgress(_trackId: string, _positionSec: number, _privateSession: boolean): Promise<void> {
    // No-op in local mock mode; suppressed on backend when privateSession === true
  }

  public async updateRemoteEq(eq: EqSettings): Promise<void> {
    this.applyEq(eq);
  }
}

export const audioEngine = new WebAudioEngine();

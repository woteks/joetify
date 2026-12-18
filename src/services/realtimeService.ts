import type { IRealtimeSocketClient, RealtimeEvent } from '@/contracts/api';
import { INITIAL_JAM_SESSION } from '@/data/mockCatalog';
import type { DirectMessage, JamSession } from '@/types/music';

/**
 * WebSocket-ready client for Jam sessions, In-App Messages, and Connect device handoff.
 * Swap internal mock emitter with `new WebSocket(...)` or Socket.IO without touching UI components.
 */
class MockRealtimeSocketClient implements IRealtimeSocketClient {
  private listeners = new Set<(event: RealtimeEvent) => void>();
  private jamState: JamSession = { ...INITIAL_JAM_SESSION };

  public async connect(_userId: string): Promise<void> {
    return;
  }

  public disconnect(): void {
    this.listeners.clear();
  }

  public subscribe(listener: (event: RealtimeEvent) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(event: RealtimeEvent): void {
    for (const listener of this.listeners) {
      listener(event);
    }
  }

  public async joinJam(code: string): Promise<JamSession> {
    this.jamState = {
      ...this.jamState,
      active: true,
      code: code.trim().toUpperCase() || 'EMERALD-842',
    };
    this.emit({ type: 'jam.queue_updated', session: this.jamState });
    return this.jamState;
  }

  public async pushJamTrack(code: string, trackId: string): Promise<void> {
    if (this.jamState.code !== code) return;
    this.jamState = {
      ...this.jamState,
      sharedQueueTrackIds: [...this.jamState.sharedQueueTrackIds, trackId],
    };
    this.emit({ type: 'jam.queue_updated', session: this.jamState });
  }

  public async sendDirectMessage(_threadId: string, text: string, sharedTrackId?: string): Promise<DirectMessage> {
    const msg: DirectMessage = {
      id: `msg-${Date.now()}`,
      senderName: 'Tariq Pratama',
      senderInitials: 'T',
      isMe: true,
      text,
      sentAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      sharedTrackId,
    };
    this.emit({ type: 'messages.received', message: msg });
    return msg;
  }

  public async transferPlayback(targetDeviceId: string, _trackId: string, _positionSec: number): Promise<void> {
    this.emit({ type: 'connect.device_transferred', deviceId: targetDeviceId });
  }
}

export const realtimeService = new MockRealtimeSocketClient();

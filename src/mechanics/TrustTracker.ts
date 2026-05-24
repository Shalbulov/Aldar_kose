import { EventBus, Events } from '../core/EventBus';

export class TrustTracker {
  private trust: number;

  constructor(initial = 50) {
    this.trust = initial;
  }

  getTrust(): number {
    return this.trust;
  }

  getState(): 'calm' | 'pressing' | 'threatening' | 'panicked' {
    if (this.trust >= 80) return 'calm';
    if (this.trust >= 50) return 'pressing';
    if (this.trust >= 20) return 'threatening';
    return 'panicked';
  }

  modify(delta: number): void {
    this.trust = Math.max(0, Math.min(100, this.trust + delta));
    EventBus.emit(Events.TRUST_CHANGED, this.trust);
  }

  setTrust(value: number): void {
    this.trust = Math.max(0, Math.min(100, value));
    EventBus.emit(Events.TRUST_CHANGED, this.trust);
  }

  load(value: number): void {
    this.trust = value;
  }
}

type EventCallback = (...args: unknown[]) => void;

export class EventBus {
  private static listeners: Map<string, EventCallback[]> = new Map();

  static on(event: string, callback: EventCallback): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)!.push(callback);
  }

  static off(event: string, callback: EventCallback): void {
    const cbs = this.listeners.get(event);
    if (cbs) {
      const idx = cbs.indexOf(callback);
      if (idx >= 0) cbs.splice(idx, 1);
    }
  }

  static emit(event: string, ...args: unknown[]): void {
    const cbs = this.listeners.get(event);
    if (cbs) {
      cbs.forEach((cb) => cb(...args));
    }
  }

  static clear(): void {
    this.listeners.clear();
  }
}

export const Events = {
  TRUST_CHANGED: 'trust_changed',
  CORRUPTION_PHASE: 'corruption_phase',
  ITEM_ADDED: 'item_added',
  JOURNAL_ENTRY: 'journal_entry',
  DIALOGUE_START: 'dialogue_start',
  DIALOGUE_END: 'dialogue_end',
  SAVE_GAME: 'save_game',
  LOAD_GAME: 'load_game',
  ZONE_COMPLETE: 'zone_complete',
  PLAYER_DEATH: 'player_death',
  HP_CHANGED: 'hp_changed',
  SHOW_HINT: 'show_hint',
  HIDE_HINT: 'hide_hint',
  ENDING: 'ending',
  INTERACT: 'interact',
} as const;

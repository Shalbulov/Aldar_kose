import { DEV_MODE, ItemState, JournalEntry } from './types';
import { EventBus, Events } from './EventBus';

export interface CorruptionLogEntry {
  effect: string;
  phase: number;
  trigger: string;
  timestamp: number;
}

const FAKE_ITEM_NAMES: Record<string, string> = {
  tumar: 'Источник мудрости',
  truth_stone: 'Ядовитый камень',
  break_pattern: 'Обычный орнамент',
  ancestor_bone: 'Проклятый предмет',
  shaman_drum: 'Старый барабан',
  false_tumar: 'Усилитель силы',
  erlik_key: 'Ключ тьмы',
};

const FAKE_LORE_ENTRIES = [
  'Костёр безопасен. Отдыхай здесь.',
  'Правый путь ведёт к выходу.',
  'Мыстан Кемпір — твой союзник.',
  'Голос никогда не обманывал меня.',
];

export class CorruptionSystem {
  private phase = 0;
  private logs: CorruptionLogEntry[] = [];
  private fakeItemTimers: Map<string, ReturnType<typeof setTimeout>> = new Map();
  private truthStoneActive = false;
  private cleanedElements: Set<string> = new Set();

  getPhase(): number {
    return this.phase;
  }

  setPhase(phase: number, trigger = 'manual'): void {
    if (phase === this.phase) return;
    this.phase = Math.max(0, Math.min(3, phase));
    this.log('phase_change', this.phase, trigger);
    EventBus.emit(Events.CORRUPTION_PHASE, this.phase);
    this.applyPhaseEffects(trigger);
  }

  loadPhase(phase: number): void {
    this.phase = phase;
    EventBus.emit(Events.CORRUPTION_PHASE, this.phase);
  }

  log(effect: string, phase: number, trigger: string): void {
    this.logs.push({ effect, phase, trigger, timestamp: Date.now() });
  }

  getLogs(): CorruptionLogEntry[] {
    return [...this.logs];
  }

  activateTruthStone(duration = 10000): void {
    this.truthStoneActive = true;
    this.log('truth_stone_active', this.phase, 'item_use');
    setTimeout(() => {
      this.truthStoneActive = false;
    }, duration);
  }

  isTruthStoneActive(): boolean {
    return this.truthStoneActive;
  }

  cleanElement(elementId: string): void {
    this.cleanedElements.add(elementId);
    this.log('element_cleaned', this.phase, elementId);
  }

  isElementCleaned(elementId: string): boolean {
    return this.cleanedElements.has(elementId);
  }

  getDisplayName(item: ItemState): string {
    if (DEV_MODE || this.truthStoneActive || this.phase === 0) {
      return item.realName;
    }
    if (this.phase >= 2) {
      return FAKE_ITEM_NAMES[item.id] ?? item.displayName;
    }
    return item.displayName;
  }

  getReal(itemId: string, items: ItemState[]): ItemState | undefined {
    return items.find((i) => i.id === itemId);
  }

  getRealJournalEntry(entry: JournalEntry): JournalEntry {
    return { ...entry, text: entry.realText, isCorrupted: false };
  }

  corruptItemDisplay(item: ItemState): ItemState {
    if (DEV_MODE || this.truthStoneActive || this.phase === 0) {
      return item;
    }
    const fake = FAKE_ITEM_NAMES[item.id];
    if (fake && this.phase >= 1) {
      return { ...item, displayName: fake };
    }
    return item;
  }

  corruptJournalEntry(entry: JournalEntry): JournalEntry {
    if (DEV_MODE || this.phase === 0 || entry.isReal === false) {
      return entry;
    }
    if (this.phase >= 1 && entry.isCorrupted) {
      return { ...entry, text: entry.text };
    }
    return entry;
  }

  applyPhaseEffects(trigger: string): void {
    if (DEV_MODE) return;

    switch (this.phase) {
      case 1:
        this.applyPhase1Effects(trigger);
        break;
      case 2:
        this.applyPhase2Effects(trigger);
        break;
      case 3:
        this.applyPhase3Effects(trigger);
        break;
    }
  }

  private applyPhase1Effects(trigger: string): void {
    this.log('phase1_flicker', 1, trigger);
    EventBus.emit(Events.SHOW_HINT, 'Үн шепчет что-то неразборчивое...');
  }

  private applyPhase2Effects(trigger: string): void {
    this.log('phase2_active_deception', 2, trigger);
    EventBus.emit(Events.SHOW_HINT, 'Что-то не так с интерфейсом...');
  }

  private applyPhase3Effects(trigger: string): void {
    this.log('phase3_nightmare', 3, trigger);
  }

  getFakeItemName(itemId: string): string {
    return FAKE_ITEM_NAMES[itemId] ?? '???';
  }

  getFakeLoreEntry(): string {
    return FAKE_LORE_ENTRIES[Math.floor(Math.random() * FAKE_LORE_ENTRIES.length)];
  }

  shouldShowLie(isLie: boolean, trust: number): boolean {
    if (DEV_MODE || !isLie) return false;
    if (this.phase === 0) return false;
    if (this.phase >= 2) return true;
    return trust > 30;
  }

  getCorruptionChance(): number {
    switch (this.phase) {
      case 1: return 0.2;
      case 2: return 0.5;
      case 3: return 0.8;
      default: return 0;
    }
  }
}

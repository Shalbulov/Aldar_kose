import { SaveData, ItemState, JournalEntry, DEFAULT_SAVE, DEV_MODE } from './types';
import { SaveSystem } from './SaveSystem';
import { CorruptionSystem } from './CorruptionSystem';
import { TrustTracker } from '../mechanics/TrustTracker';
import { ParasiteVoice } from './ParasiteVoice';
import { EventBus, Events } from './EventBus';

export class GameManager {
  private static instance: GameManager;
  save: SaveData;
  corruption: CorruptionSystem;
  trust: TrustTracker;
  voice: ParasiteVoice;

  private constructor() {
    this.save = SaveSystem.createNew();
    this.corruption = new CorruptionSystem();
    this.trust = new TrustTracker(50);
    this.voice = new ParasiteVoice(this.save.parasite_memory);
  }

  static getInstance(): GameManager {
    if (!GameManager.instance) {
      GameManager.instance = new GameManager();
    }
    return GameManager.instance;
  }

  newGame(): void {
    this.save = SaveSystem.createNew();
    this.corruption = new CorruptionSystem();
    this.trust = new TrustTracker(50);
    this.voice = new ParasiteVoice(this.save.parasite_memory);
    SaveSystem.deleteSave();
  }

  loadGame(): boolean {
    const loaded = SaveSystem.load();
    if (!loaded) return false;
    this.save = loaded;
    this.corruption.loadPhase(loaded.corruption_phase);
    this.trust.load(loaded.trust);
    this.voice.loadMemory(loaded.parasite_memory);
    return true;
  }

  persist(): void {
    this.save.trust = this.trust.getTrust();
    this.save.corruption_phase = this.corruption.getPhase();
    this.save.parasite_memory = this.voice.getMemory();
    SaveSystem.save(this.save);
    EventBus.emit(Events.SAVE_GAME);
  }

  addItem(item: ItemState): boolean {
    if (this.save.inventory.length >= 8) return false;
    if (this.save.inventory.some((i) => i.id === item.id)) return false;
    this.save.inventory.push({ ...item });
    if (!this.save.artifacts_found.includes(item.id)) {
      const keyArtifacts = ['tumar', 'truth_stone', 'break_pattern', 'ancestor_bone', 'shaman_drum'];
      if (keyArtifacts.includes(item.id)) {
        this.save.artifacts_found.push(item.id);
      }
    }
    EventBus.emit(Events.ITEM_ADDED, item);
    return true;
  }

  removeItem(itemId: string): void {
    this.save.inventory = this.save.inventory.filter((i) => i.id !== itemId);
  }

  hasItem(itemId: string): boolean {
    return this.save.inventory.some((i) => i.id === itemId);
  }

  addJournalEntry(text: string, isReal = true): void {
    const entry: JournalEntry = {
      id: `entry_${Date.now()}`,
      text,
      realText: text,
      timestamp: Date.now(),
      isReal,
      isCorrupted: false,
    };

    if (this.corruption.getPhase() >= 1 && isReal && Math.random() < this.corruption.getCorruptionChance()) {
      entry.isCorrupted = true;
      entry.text = this.corruption.getFakeLoreEntry();
    }

    this.save.journal.unshift(entry);
    if (this.save.journal.length > 30) {
      this.save.journal = this.save.journal.slice(0, 30);
    }
    EventBus.emit(Events.JOURNAL_ENTRY, entry);
  }

  setFlag(flag: string, value = true): void {
    this.save.flags[flag] = value;
  }

  getFlag(flag: string): boolean {
    return this.save.flags[flag] === true;
  }

  enterZone(zone: number): void {
    this.save.zone = zone;
    const phaseMap: Record<number, number> = { 1: 0, 2: 1, 3: 2, 4: 3 };
    const targetPhase = phaseMap[zone] ?? 0;
    if (targetPhase > this.corruption.getPhase()) {
      this.corruption.setPhase(targetPhase, `enter_zone_${zone}`);
    }
    this.persist();
  }

  updateDevPanel(): void {
    if (!DEV_MODE) return;
    const panel = document.getElementById('dev-panel');
    if (panel) panel.classList.remove('hidden');
    const trustEl = document.getElementById('dev-trust');
    const corrEl = document.getElementById('dev-corruption');
    const zoneEl = document.getElementById('dev-zone');
    if (trustEl) trustEl.textContent = String(this.trust.getTrust());
    if (corrEl) corrEl.textContent = String(this.corruption.getPhase());
    if (zoneEl) zoneEl.textContent = String(this.save.zone);
  }

  getRealItem(itemId: string): ItemState | undefined {
    return this.corruption.getReal(itemId, this.save.inventory);
  }
}

export const gameManager = GameManager.getInstance();

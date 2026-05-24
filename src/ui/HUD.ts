import { EventBus, Events } from '../core/EventBus';
import { gameManager } from '../core/GameManager';
import { parasiteHUD } from './ParasiteHUD';

export class HUD {
  private hpFill: HTMLElement | null;
  private zoneLabel: HTMLElement | null;
  private interactionPrompt: HTMLElement | null;

  constructor() {
    this.hpFill = document.getElementById('hp-fill');
    this.zoneLabel = document.getElementById('zone-label');
    this.interactionPrompt = document.getElementById('interaction-prompt');

    EventBus.on(Events.HP_CHANGED, this.updateHp.bind(this));
    EventBus.on(Events.TRUST_CHANGED, () => gameManager.updateDevPanel());
    EventBus.on(Events.CORRUPTION_PHASE, () => gameManager.updateDevPanel());
  }

  updateHp(hp: unknown): void {
    const data = hp as { current: number; max: number };
    if (this.hpFill) {
      this.hpFill.style.width = `${(data.current / data.max) * 100}%`;
    }
  }

  setZoneLabel(name: string): void {
    if (this.zoneLabel) this.zoneLabel.textContent = name;
  }

  showInteraction(text = '[E] Взаимодействие'): void {
    if (this.interactionPrompt) {
      this.interactionPrompt.textContent = text;
      this.interactionPrompt.classList.remove('hidden');
    }
  }

  hideInteraction(): void {
    this.interactionPrompt?.classList.add('hidden');
  }

  toggleInventory(): void {
    const gm = gameManager;
    const visible = parasiteHUD.renderInventory !== undefined;
    const invEl = document.getElementById('parasite-inventory');
    const isHidden = invEl?.classList.contains('hidden') ?? true;
    parasiteHUD.renderInventory(gm.save.inventory, isHidden);
  }

  toggleJournal(): void {
    const gm = gameManager;
    const journalEl = document.getElementById('parasite-journal');
    const isHidden = journalEl?.classList.contains('hidden') ?? true;
    parasiteHUD.renderJournal(gm.save.journal, isHidden);
  }
}

export const hud = new HUD();

import { DEV_MODE } from '../core/types';
import { gameManager } from '../core/GameManager';
import { EventBus, Events } from '../core/EventBus';
import type { ItemState, JournalEntry } from '../core/types';

export class ParasiteHUD {
  private overlay: HTMLElement | null;
  private hintsEl: HTMLElement | null;
  private falseButtonsEl: HTMLElement | null;
  private inventoryEl: HTMLElement | null;
  private journalEl: HTMLElement | null;
  private dialogueEl: HTMLElement | null;
  private hideButtonTimer: ReturnType<typeof setTimeout> | null = null;
  private phaseInterval: ReturnType<typeof setInterval> | null = null;

  constructor() {
    this.overlay = document.getElementById('corruption-overlay');
    this.hintsEl = document.getElementById('parasite-hints');
    this.falseButtonsEl = document.getElementById('false-buttons');
    this.inventoryEl = document.getElementById('parasite-inventory');
    this.journalEl = document.getElementById('parasite-journal');
    this.dialogueEl = document.getElementById('parasite-dialogue');

    EventBus.on(Events.CORRUPTION_PHASE, this.onPhaseChange.bind(this));
    EventBus.on(Events.SHOW_HINT, this.showHint.bind(this));
    EventBus.on(Events.HIDE_HINT, this.hideHints.bind(this));
  }

  private onPhaseChange(phase: unknown): void {
    if (DEV_MODE) return;
    const p = phase as number;
    document.body.className = `corruption-phase-${p}`;
    if (this.overlay) {
      this.overlay.className = `phase-${p}`;
    }
    this.stopPhaseEffects();
    if (p >= 2) this.startPhase2Effects();
    if (p >= 3) this.startPhase3Effects();
  }

  showHint(text: unknown): void {
    if (DEV_MODE || !this.hintsEl) return;
    const hint = document.createElement('div');
    hint.className = 'parasite-hint text-flicker';
    hint.textContent = text as string;
    this.hintsEl.appendChild(hint);
    setTimeout(() => hint.remove(), 8000);
  }

  hideHints(): void {
    if (this.hintsEl) this.hintsEl.innerHTML = '';
  }

  showVoiceDialogue(text: string): void {
    if (!this.dialogueEl) return;
    this.dialogueEl.classList.remove('hidden');
    this.dialogueEl.innerHTML = `<div class="parasite-voice-text"><strong>Үн:</strong> ${text}</div>`;
    setTimeout(() => this.dialogueEl?.classList.add('hidden'), 6000);
  }

  renderInventory(items: ItemState[], visible: boolean): void {
    if (!this.inventoryEl) return;
    if (!visible) {
      this.inventoryEl.classList.add('hidden');
      return;
    }
    this.inventoryEl.classList.remove('hidden');
    const gm = gameManager;
    const phase = gm.corruption.getPhase();

    let html = '<h2 style="font-family:var(--font-display);font-size:12px;color:var(--color-gold)">Инвентарь</h2><div class="inventory-grid">';
    items.forEach((item) => {
      const display = gm.corruption.getDisplayName(item);
      html += `<div class="inventory-slot" data-id="${item.id}">${display}</div>`;
    });

    if (phase >= 2 && !DEV_MODE) {
      html += '<div class="inventory-slot ghost-item">???</motion.div>';
    }
    html += '</div><button class="menu-btn" id="close-inv" style="margin-top:12px">Закрыть</button>';
    this.inventoryEl.innerHTML = html;

    this.inventoryEl.querySelector('#close-inv')?.addEventListener('click', () => {
      this.inventoryEl?.classList.add('hidden');
    });

    if (phase >= 1 && !DEV_MODE) {
      this.applyPhase1ItemFlicker(items);
    }
  }

  private applyPhase1ItemFlicker(items: ItemState[]): void {
    if (items.length === 0) return;
    const target = items[Math.floor(Math.random() * items.length)];
    const slot = this.inventoryEl?.querySelector(`[data-id="${target.id}"]`);
    if (slot) {
      const fake = gameManager.corruption.getFakeItemName(target.id);
      slot.textContent = fake;
      setTimeout(() => {
        slot.textContent = gameManager.corruption.getDisplayName(target);
      }, 3000);
    }
  }

  renderJournal(entries: JournalEntry[], visible: boolean): void {
    if (!this.journalEl) return;
    if (!visible) {
      this.journalEl.classList.add('hidden');
      return;
    }
    this.journalEl.classList.remove('hidden');
    const gm = gameManager;

    let html = '<h2 style="font-family:var(--font-display);font-size:12px;color:var(--color-gold)">Журнал</h2>';
    entries.forEach((entry) => {
      const corrupted = gm.corruption.corruptJournalEntry(entry);
      const cls = corrupted.isCorrupted ? 'corrupted' : 'real';
      html += `<div class="journal-entry ${cls}"><span class="entry-time">${new Date(entry.timestamp).toLocaleTimeString()}</span><br/>${corrupted.text}</div>`;
    });
    html += '<button class="menu-btn" id="close-journal" style="margin-top:12px">Закрыть</button>';
    this.journalEl.innerHTML = html;
    this.journalEl.querySelector('#close-journal')?.addEventListener('click', () => {
      this.journalEl?.classList.add('hidden');
    });
  }

  makeButtonFlee(buttonEl: HTMLElement): void {
    buttonEl.classList.add('flee');
    buttonEl.addEventListener('mouseenter', () => {
      const x = Math.random() * 200 - 100;
      const y = Math.random() * 100 - 50;
      buttonEl.style.setProperty('--flee-x', `${x}px`);
      buttonEl.style.setProperty('--flee-y', `${y}px`);
    });
  }

  injectFalseButton(label: string): void {
    if (DEV_MODE || !this.falseButtonsEl) return;
    const btn = document.createElement('button');
    btn.className = 'false-action-btn';
    btn.textContent = label;
    btn.style.left = `${20 + Math.random() * 60}%`;
    btn.style.top = `${20 + Math.random() * 50}%`;
    btn.onclick = () => {
      gameManager.trust.modify(3);
      btn.textContent = 'Спасибо';
      setTimeout(() => btn.remove(), 1000);
    };
    this.falseButtonsEl.appendChild(btn);
  }

  showFakeDeathScreen(): void {
    if (DEV_MODE) return;
    const screen = document.createElement('div');
    screen.className = 'fake-death-screen';
    screen.innerHTML = '<h1>ТЫ МЁРТВ</h1><button>Продолжить</button>';
    screen.querySelector('button')?.addEventListener('click', () => {
      /* intentionally does nothing — anti-softlock: ESC still works */
    });
    document.body.appendChild(screen);
    setTimeout(() => screen.remove(), 5000);
  }

  flashTruth(): void {
    document.body.classList.add('flash-truth');
    setTimeout(() => document.body.classList.remove('flash-truth'), 150);
  }

  private startPhase2Effects(): void {
    this.phaseInterval = setInterval(() => {
      if (Math.random() < 0.3) {
        this.injectFalseButton(['Открыть', 'Взять', 'Идти сюда', 'Довериться'][Math.floor(Math.random() * 4)]);
      }
      const prompt = document.getElementById('interaction-prompt');
      if (prompt && Math.random() < 0.2) {
        prompt.classList.add('hidden');
        if (this.hideButtonTimer) clearTimeout(this.hideButtonTimer);
        this.hideButtonTimer = setTimeout(() => prompt.classList.remove('hidden'), 2500);
      }
    }, 12000);
  }

  private startPhase3Effects(): void {
    if (Math.random() < 0.3) {
      setTimeout(() => this.showFakeDeathScreen(), 30000);
    }
    setInterval(() => {
      if (Math.random() < 0.1) this.flashTruth();
    }, 45000);

    for (let i = 0; i < 3; i++) {
      const orn = document.createElement('div');
      orn.className = 'ornament-alive';
      orn.style.left = `${10 + i * 30}%`;
      orn.style.top = `${15 + i * 20}%`;
      orn.onclick = () => {
        gameManager.trust.modify(2);
        orn.remove();
      };
      this.falseButtonsEl?.appendChild(orn);
    }
  }

  private stopPhaseEffects(): void {
    if (this.phaseInterval) {
      clearInterval(this.phaseInterval);
      this.phaseInterval = null;
    }
    if (this.falseButtonsEl) this.falseButtonsEl.innerHTML = '';
  }

  clearAll(): void {
    this.stopPhaseEffects();
    document.body.className = '';
    if (this.overlay) this.overlay.className = '';
    this.hideHints();
  }
}

export const parasiteHUD = new ParasiteHUD();

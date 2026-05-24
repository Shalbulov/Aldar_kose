export class DaemonHUD {
  private scoreEl!: HTMLElement;
  private keyEl!: HTMLElement;
  private hintEl!: HTMLElement;
  private healthFillEl!: HTMLElement;
  private healthTextEl!: HTMLElement;
  private ready = false;

  init(): void {
    if (this.ready) return;
    this.scoreEl = document.getElementById('daemon-score')!;
    this.keyEl = document.getElementById('daemon-key')!;
    this.hintEl = document.getElementById('daemon-hint')!;
    this.healthFillEl = document.getElementById('daemon-health-fill')!;
    this.healthTextEl = document.getElementById('daemon-health-text')!;
    document.getElementById('daemon-hud')?.classList.remove('hidden');
    document.getElementById('dom-hud')?.classList.add('hidden');
    document.getElementById('parasite-hud')?.classList.add('hidden');
    this.ready = true;
  }

  setScore(score: number): void {
    if (!this.ready) this.init();
    this.scoreEl.textContent = String(score).padStart(5, '0');
  }

  setKey(hasKey: boolean): void {
    if (!this.ready) this.init();
    this.keyEl.style.opacity = hasKey ? '1' : '0.2';
  }

  setHp(hp: number, maxHp: number): void {
    if (!this.ready) this.init();
    const current = Math.max(0, Math.min(hp, maxHp));
    const pct = maxHp > 0 ? (current / maxHp) * 100 : 0;
    this.healthFillEl.style.width = `${pct}%`;
    this.healthTextEl.textContent = `${current}/${maxHp}`;
    this.healthFillEl.classList.toggle('daemon-health-low', current <= 3);
  }

  showHint(text: string): void {
    if (!this.ready) this.init();
    this.hintEl.textContent = text;
  }

  hide(): void {
    document.getElementById('daemon-hud')?.classList.add('hidden');
  }
}

export const daemonHUD = new DaemonHUD();

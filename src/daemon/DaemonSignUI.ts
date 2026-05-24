/** DOM-окна: табличка с числом врагов и поздравление за зачистку. */
export class DaemonSignUI {
  private interactEl!: HTMLElement;
  private signPanel!: HTMLElement;
  private signTitleEl!: HTMLElement;
  private signBodyEl!: HTMLElement;
  private signHintEl!: HTMLElement;
  private victoryPanel!: HTMLElement;
  private deathPanel!: HTMLElement;
  private onVictoryClose: (() => void) | null = null;
  private onRetry: (() => void) | null = null;
  private ready = false;

  init(): void {
    if (this.ready) return;
    this.interactEl = document.getElementById('daemon-interact')!;
    this.signPanel = document.getElementById('daemon-sign-panel')!;
    this.signTitleEl = document.getElementById('daemon-sign-title')!;
    this.signBodyEl = document.getElementById('daemon-sign-body')!;
    this.signHintEl = document.getElementById('daemon-sign-hint')!;
    this.victoryPanel = document.getElementById('daemon-victory-panel')!;
    this.deathPanel = document.getElementById('daemon-death-panel')!;

    document.getElementById('daemon-sign-close')?.addEventListener('click', () => this.hideSign());
    document.getElementById('daemon-victory-btn')?.addEventListener('click', () => this.hideVictory());
    document.getElementById('daemon-retry-btn')?.addEventListener('click', () => this.hideDeath());

    this.ready = true;
  }

  showInteractPrompt(show: boolean): void {
    if (!this.ready) this.init();
    this.interactEl.classList.toggle('hidden', !show);
  }

  isSignOpen(): boolean {
    return !this.signPanel.classList.contains('hidden');
  }

  isVictoryOpen(): boolean {
    return !this.victoryPanel.classList.contains('hidden');
  }

  isDeathOpen(): boolean {
    return !this.deathPanel.classList.contains('hidden');
  }

  isModalOpen(): boolean {
    return this.isSignOpen() || this.isVictoryOpen() || this.isDeathOpen();
  }

  showSignInfo(opts: {
    direction: string;
    alive: number;
    total: number;
  }): void {
    if (!this.ready) this.init();
    this.signTitleEl.textContent = 'Указатель';
    this.signBodyEl.innerHTML = `
      <p class="daemon-sign-direction">${opts.direction}</p>
      <p class="daemon-sign-stat">
        <span class="daemon-sign-stat-label">Врагов на кладбище</span>
        <span class="daemon-sign-stat-value">${opts.alive}</span>
        <span class="daemon-sign-stat-of">из ${opts.total}</span>
      </p>
    `;
    this.signHintEl.textContent = opts.alive === 0
      ? 'Кладбище зачищено. Можно идти дальше!'
      : 'Уничтожьте всех врагов, чтобы пройти дальше.';
    this.signPanel.classList.remove('hidden');
    this.interactEl.classList.add('hidden');
  }

  hideSign(): void {
    this.signPanel.classList.add('hidden');
  }

  showVictory(onClose?: () => void): void {
    if (!this.ready) this.init();
    this.onVictoryClose = onClose ?? null;
    this.hideSign();
    this.interactEl.classList.add('hidden');
    this.victoryPanel.classList.remove('hidden');
  }

  hideVictory(): void {
    this.victoryPanel.classList.add('hidden');
    const cb = this.onVictoryClose;
    this.onVictoryClose = null;
    cb?.();
  }

  showDeath(onRetry?: () => void): void {
    if (!this.ready) this.init();
    this.onRetry = onRetry ?? null;
    this.hideSign();
    this.interactEl.classList.add('hidden');
    this.deathPanel.classList.remove('hidden');
  }

  hideDeath(): void {
    this.deathPanel.classList.add('hidden');
    const cb = this.onRetry;
    this.onRetry = null;
    cb?.();
  }
}

export const daemonSignUI = new DaemonSignUI();

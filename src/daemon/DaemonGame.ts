import { Act, PlayerChar } from './daemonConfig';

export interface ActState {
  scene: number;
  persistent: string[];
}

class DaemonGameState {
  score = 0;
  hasKey = false;
  bossFight = false;
  playerChar = PlayerChar.HUMAN_SWORD;
  playerSpawn = { x: 168, y: 94 };
  continueGame = false;
  curAct = Act.HELL;
  actSpecific: Record<Act, ActState> = {
    [Act.HELL]: { scene: 1, persistent: [] },
    [Act.GRAVEYARD]: { scene: 1, persistent: [] },
  };

  reset(): void {
    this.score = 0;
    this.hasKey = false;
    this.bossFight = false;
    this.playerChar = PlayerChar.HUMAN;
    this.playerSpawn = { x: 168, y: 94 };
    this.continueGame = false;
    this.curAct = Act.HELL;
    this.actSpecific = {
      [Act.HELL]: { scene: 1, persistent: [] },
      [Act.GRAVEYARD]: { scene: 1, persistent: [] },
    };
  }

  isPersistent(flag: string): boolean {
    return this.actSpecific[this.curAct].persistent.includes(flag);
  }

  setPersistent(flag: string): void {
    const p = this.actSpecific[this.curAct].persistent;
    if (!p.includes(flag)) p.push(flag);
  }
}

export const daemonGame = new DaemonGameState();

const SAVE_KEY = 'daemon_vs_demon_save';

export function saveDaemonGame(): void {
  localStorage.setItem(SAVE_KEY, JSON.stringify({
    score: daemonGame.score,
    hasKey: daemonGame.hasKey,
    playerChar: daemonGame.playerChar,
    playerSpawn: daemonGame.playerSpawn,
    curAct: daemonGame.curAct,
    actSpecific: daemonGame.actSpecific,
    continueGame: true,
  }));
}

export function loadDaemonGame(): boolean {
  const raw = localStorage.getItem(SAVE_KEY);
  if (!raw) return false;
  try {
    const data = JSON.parse(raw);
    daemonGame.score = data.score ?? 0;
    daemonGame.hasKey = data.hasKey ?? false;
    daemonGame.playerChar = data.playerChar ?? PlayerChar.HUMAN_SWORD;
    daemonGame.playerSpawn = data.playerSpawn ?? { x: 168, y: 94 };
    daemonGame.curAct = data.curAct ?? Act.GRAVEYARD;
    daemonGame.actSpecific = data.actSpecific ?? daemonGame.actSpecific;
    daemonGame.continueGame = true;
    return true;
  } catch {
    return false;
  }
}

export function hasDaemonSave(): boolean {
  return localStorage.getItem(SAVE_KEY) !== null;
}

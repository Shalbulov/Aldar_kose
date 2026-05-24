import { DEFAULT_SAVE, SaveData } from './types';

const SAVE_KEY = 'aldar_kose_save';

export class SaveSystem {
  static save(data: SaveData): void {
    data.timestamp = Date.now();
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    } catch {
      console.warn('SaveSystem: failed to write save');
    }
  }

  static load(): SaveData | null {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as SaveData;
      return { ...DEFAULT_SAVE, ...parsed };
    } catch {
      return null;
    }
  }

  static hasSave(): boolean {
    return localStorage.getItem(SAVE_KEY) !== null;
  }

  static deleteSave(): void {
    localStorage.removeItem(SAVE_KEY);
  }

  static createNew(): SaveData {
    return JSON.parse(JSON.stringify(DEFAULT_SAVE)) as SaveData;
  }
}

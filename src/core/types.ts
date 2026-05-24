export interface ItemState {
  id: string;
  realName: string;
  displayName: string;
  description: string;
  realDescription: string;
  effect?: string;
  quantity?: number;
}

export interface JournalEntry {
  id: string;
  text: string;
  realText: string;
  timestamp: number;
  isReal: boolean;
  isCorrupted?: boolean;
}

export interface PlayerStats {
  hp: number;
  maxHp: number;
  x: number;
  y: number;
  hasDoubleJump: boolean;
  hasDash: boolean;
  tumarThrows: number;
}

export interface ParasiteMemory {
  times_doubted: number;
  lies_caught: number;
  items_inspected: string[];
  hesitation_spots: string[];
  secret_paths_found: number;
  voice_calls: number;
}

export interface SaveData {
  zone: number;
  corruption_phase: number;
  trust: number;
  inventory: ItemState[];
  journal: JournalEntry[];
  player_stats: PlayerStats;
  parasite_memory: ParasiteMemory;
  flags: Record<string, boolean>;
  timestamp: number;
  artifacts_found: string[];
  ending_type?: string;
  absorbed?: boolean;
}

export interface DialogueData {
  id: string;
  speaker: string;
  phase: number;
  trigger?: string;
  text_real: string;
  text_corrupted?: string;
  is_lie?: boolean;
  trust_change?: number;
  options?: DialogueOption[];
  notes?: string;
}

export interface DialogueOption {
  text: string;
  trust_change?: number;
  flag?: string;
  next?: string;
}

export interface LevelObject {
  type: 'platform' | 'fire' | 'chest' | 'npc' | 'enemy' | 'gate' | 'item' | 'puzzle' | 'anchor' | 'trap';
  x: number;
  y: number;
  width?: number;
  height?: number;
  id?: string;
  data?: Record<string, unknown>;
}

export interface LevelData {
  id: string;
  name: string;
  nameKz: string;
  width: number;
  height: number;
  palette: string[];
  groundY: number;
  objects: LevelObject[];
  spawnX: number;
  spawnY: number;
}

export const DEV_MODE = import.meta.env.DEV;

export { GAME_WIDTH, GAME_HEIGHT } from '../assets/daemonConfig';

export const DEFAULT_SAVE: SaveData = {
  zone: 1,
  corruption_phase: 0,
  trust: 50,
  inventory: [],
  journal: [],
  player_stats: {
    hp: 100,
    maxHp: 100,
    x: 80,
    y: 200,
    hasDoubleJump: false,
    hasDash: false,
    tumarThrows: 3,
  },
  parasite_memory: {
    times_doubted: 0,
    lies_caught: 0,
    items_inspected: [],
    hesitation_spots: [],
    secret_paths_found: 0,
    voice_calls: 0,
  },
  flags: {},
  timestamp: Date.now(),
  artifacts_found: [],
};

export const RESISTANCE_ARTIFACTS = [
  'tumar',
  'truth_stone',
  'break_pattern',
  'ancestor_bone',
  'shaman_drum',
];

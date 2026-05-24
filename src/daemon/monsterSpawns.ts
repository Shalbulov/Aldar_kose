export type MonsterKind = 'monster_1' | 'monster_2' | 'monster_3' | 'boss';

export interface MonsterSpawnConfig {
  x: number;
  y: number;
  kind: MonsterKind;
}

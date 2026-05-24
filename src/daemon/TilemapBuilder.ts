import Phaser from 'phaser';
import act2Level from './data/act2-level.json';
import tileRegions from './data/tile-regions.json';

interface TileCell {
  x: number;
  y: number;
  id: number;
}

interface LevelEntity {
  name: string;
  x: number;
  y: number;
  scene: string;
}

export interface BuiltLevel {
  map: Phaser.Tilemaps.Tilemap;
  groundLayer: Phaser.Tilemaps.TilemapLayer;
  wallLayer: Phaser.Tilemaps.TilemapLayer;
  width: number;
  height: number;
}

const DEFAULT_FLOOR_ID = 30;
/** Кирпичная стена по периметру карты (Godot tile id). */
const PERIMETER_WALL_ID = 16;

function godotIdToFrame(id: number): number {
  const region = (tileRegions as Record<string, { frame?: number }>)[String(id)];
  return region?.frame ?? DEFAULT_FLOOR_ID;
}

/** Заливает все клетки без стены базовой плиткой — без пустот и «ямы» вне тропы. */
function fillAllNonWallFloor(
  groundLayer: Phaser.Tilemaps.TilemapLayer,
  wallTiles: TileCell[],
  defaultFrame: number,
  mapW: number,
  mapH: number,
): void {
  const walls = new Set(wallTiles.map((t) => `${t.x},${t.y}`));

  for (let y = 0; y < mapH; y++) {
    for (let x = 0; x < mapW; x++) {
      if (walls.has(`${x},${y}`)) continue;
      const tile = groundLayer.getTileAt(x, y);
      if (!tile || tile.index === -1) {
        groundLayer.putTileAt(defaultFrame, x, y);
      }
    }
  }
}

/** Кирпичи по краю карты, где ещё нет стены. */
function paintPerimeterWalls(
  wallLayer: Phaser.Tilemaps.TilemapLayer,
  mapW: number,
  mapH: number,
): void {
  const frame = godotIdToFrame(PERIMETER_WALL_ID);

  for (let x = 0; x < mapW; x++) {
    for (const y of [0, mapH - 1]) {
      const t = wallLayer.getTileAt(x, y);
      if (!t || t.index === -1) wallLayer.putTileAt(frame, x, y);
    }
  }
  for (let y = 0; y < mapH; y++) {
    for (const x of [0, mapW - 1]) {
      const t = wallLayer.getTileAt(x, y);
      if (!t || t.index === -1) wallLayer.putTileAt(frame, x, y);
    }
  }
}

function paintGraveBackground(scene: Phaser.Scene, worldW: number, worldH: number): void {
  if (!scene.textures.exists('bg_grave')) return;
  const tex = scene.textures.get('bg_grave');
  const tw = tex.getSourceImage().width || 24;
  const th = tex.getSourceImage().height || 13;
  for (let x = 0; x < worldW + tw; x += tw) {
    for (let y = 0; y < worldH + th; y += th) {
      const tile = scene.add.image(x, y, 'bg_grave').setOrigin(0, 0).setDepth(-50);
      tile.setAlpha(0.85);
    }
  }
}

export function buildAct2Tilemap(
  scene: Phaser.Scene,
  spawnX: number,
  spawnY: number,
): BuiltLevel {
  const level = act2Level as {
    width: number;
    height: number;
    tileSize: number;
    tilemaps: Record<string, TileCell[]>;
  };

  const ts = level.tileSize;
  const mapW = Math.ceil(level.width / ts);
  const mapH = Math.ceil(level.height / ts);
  const defaultFrame = godotIdToFrame(DEFAULT_FLOOR_ID);

  paintGraveBackground(scene, level.width, level.height);

  const map = scene.make.tilemap({ tileWidth: ts, tileHeight: ts, width: mapW, height: mapH });
  const tileset = map.addTilesetImage('tiles', 'tiles_sheet', ts, ts, 0, 0)!;
  const groundLayer = map.createBlankLayer('ground', tileset, 0, 0, mapW, mapH)!;
  const wallLayer = map.createBlankLayer('walls', tileset, 0, 0, mapW, mapH)!;

  const floorTiles = [...(level.tilemaps.base_ground ?? []), ...(level.tilemaps.ground ?? [])];
  const wallTiles = level.tilemaps.walls ?? [];

  floorTiles.forEach((t) => {
    if (t.y < 0 || t.y >= mapH || t.x < 0 || t.x >= mapW) return;
    const frame = godotIdToFrame(t.id);
    if (frame >= 0) groundLayer.putTileAt(frame, t.x, t.y);
  });

  wallTiles.forEach((t) => {
    if (t.y < 0 || t.y >= mapH || t.x < 0 || t.x >= mapW) return;
    wallLayer.putTileAt(godotIdToFrame(t.id), t.x, t.y);
  });

  fillAllNonWallFloor(groundLayer, wallTiles, defaultFrame, mapW, mapH);
  paintPerimeterWalls(wallLayer, mapW, mapH);

  groundLayer.setDepth(-5);
  wallLayer.setDepth(0);
  wallLayer.setCollisionByExclusion([-1, 0]);

  paintGraveDecor(scene, level.tilemaps.ground ?? []);

  return { map, groundLayer, wallLayer, width: level.width, height: level.height };
}

function paintGraveDecor(scene: Phaser.Scene, groundTiles: TileCell[]): void {
  groundTiles
    .filter((t) => t.id === 12 || t.id === 13)
    .forEach((t) => {
      const region = (tileRegions as Record<string, { crop?: { x: number; y: number; w: number; h: number } }>)[String(t.id)];
      if (!region?.crop) return;
      const img = scene.add.image(t.x * 8, t.y * 8, 'tileset_full');
      img.setOrigin(0, 0);
      img.setCrop(region.crop.x, region.crop.y, region.crop.w, region.crop.h);
      img.setDepth(8);
    });
}

export function getAct2Entities(): LevelEntity[] {
  return (act2Level as { entities: LevelEntity[] }).entities;
}

export function sceneToType(scenePath: string): string {
  if (scenePath.includes('monster_1')) return 'monster_1';
  if (scenePath.includes('monster_2')) return 'monster_2';
  if (scenePath.includes('monster_3')) return 'monster_3';
  if (scenePath.includes('boss.tscn')) return 'boss';
  if (scenePath.includes('boss_gate')) return 'boss_gate';
  if (scenePath.includes('box_coin')) return 'box_coin';
  if (scenePath.includes('box_key')) return 'box_key';
  if (scenePath.includes('gate.tscn')) return 'gate';
  if (scenePath.includes('fire_stand')) return 'fire';
  if (scenePath.includes('small_fire_front')) return 'fire_small';
  if (scenePath.includes('switch')) return 'switch';
  if (scenePath.includes('small_entrance')) return 'small_door';
  if (scenePath.includes('blood_splatter')) return 'blood';
  if (scenePath.includes('bridge')) return 'bridge';
  return 'unknown';
}

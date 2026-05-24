/**
 * Extract act_2 tilemaps, entity positions, and tileset region map from Godot project.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const TSCN = path.join(ROOT, 'Daemon-vs-Demon/scenes/act_2/act_2.tscn');
const TRES = path.join(ROOT, 'Daemon-vs-Demon/assets/tileset.tres');
const OUT_DIR = path.join(ROOT, 'game/src/daemon/data');

function decodeCellKey(key) {
  const x = key & 0xffff;
  let y = key >> 16;
  if (y >= 0x8000) y -= 0x10000;
  return { x, y };
}

function parseTileData(line) {
  const m = line.match(/tile_data = IntArray\(([^)]+)\)/);
  if (!m) return [];
  const nums = m[1].split(',').map((s) => parseInt(s.trim(), 10));
  const tiles = [];
  for (let i = 0; i + 1 < nums.length; i += 2) {
    const { x, y } = decodeCellKey(nums[i]);
    if (x < 0 || x > 350 || y < -2 || y > 100) continue;
    tiles.push({ x, y, id: nums[i + 1] });
  }
  return tiles;
}

function parseTileRegions(tresContent) {
  const regions = {};
  const re = /(\d+)\/region = Rect2\(\s*([\d.]+),\s*([\d.]+),\s*([\d.]+),\s*([\d.]+)\s*\)/g;
  let m;
  while ((m = re.exec(tresContent)) !== null) {
    const id = parseInt(m[1], 10);
    const rx = parseFloat(m[2]);
    const ry = parseFloat(m[3]);
    const rw = parseFloat(m[4]);
    const rh = parseFloat(m[5]);
    const cols = 44;
    if (rw === 8 && rh === 8) {
      regions[id] = { frame: (rx / 8) + (ry / 8) * cols, w: 8, h: 8 };
    } else {
      regions[id] = { frame: -1, crop: { x: rx, y: ry, w: rw, h: rh } };
    }
  }
  return regions;
}

function parseExtResources(content) {
  const map = {};
  const re = /\[ext_resource path="([^"]+)" type="([^"]+)" id=(\d+)\]/g;
  let m;
  while ((m = re.exec(content)) !== null) {
    map[parseInt(m[3], 10)] = m[1].replace('res://scenes/', '').replace('res://', '');
  }
  return map;
}

function parseEntities(content, extResources) {
  const entities = [];
  const re = /\[node name="([^"]+)" parent="([^"]+)" instance=ExtResource\(\s*(\d+)\s*\)\][\s\S]*?(?=\[node|\Z)/g;
  let m;
  while ((m = re.exec(content)) !== null) {
    const [, name, parent, extId] = m;
    const block = m[0];
    const posM = block.match(/transform\/pos = Vector2\(\s*([-\d.]+),\s*([-\d.]+)\s*\)/);
    if (!posM) continue;
    entities.push({
      name,
      parent,
      x: parseFloat(posM[1]),
      y: parseFloat(posM[2]),
      scene: extResources[parseInt(extId, 10)] ?? null,
    });
  }
  return entities.filter((e) => e.scene);
}

const tscn = fs.readFileSync(TSCN, 'utf8');
const tres = fs.readFileSync(TRES, 'utf8');
const extResources = parseExtResources(tscn);
const tileRegions = parseTileRegions(tres);

const tilemapNames = ['base_ground', 'ground', 'walls'];
const tilemaps = {};
for (const name of tilemapNames) {
  const re = new RegExp(`\\[node name="${name}" type="TileMap" parent="\\."\\][\\s\\S]*?tile_data = IntArray\\([^)]+\\)`, 'm');
  const block = tscn.match(re);
  if (block) tilemaps[name] = parseTileData(block[0]);
}

const entities = parseEntities(tscn, extResources);

const level = {
  width: 2816,
  height: 640,
  tileSize: 8,
  tilemaps,
  entities,
};

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.writeFileSync(path.join(OUT_DIR, 'act2-level.json'), JSON.stringify(level));
fs.writeFileSync(path.join(OUT_DIR, 'tile-regions.json'), JSON.stringify(tileRegions));
console.log('Entities:', entities.length);
console.log('Tiles:', Object.fromEntries(Object.entries(tilemaps).map(([k, v]) => [k, v.length])));
console.log('Tile regions:', Object.keys(tileRegions).length);

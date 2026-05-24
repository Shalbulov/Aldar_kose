export const ASSET_BASE = '/assets/daemon';

export const GAME_WIDTH = 320;
export const GAME_HEIGHT = 180;

export const FRAME = {
  player: { w: 64, h: 64, cols: 8, rows: 12 },
  monster1: { w: 64, h: 64, cols: 8, rows: 5 },
  monster2: { w: 52, h: 22, cols: 8, rows: 5 },
  monster3: { w: 64, h: 64, cols: 8, rows: 4 },
  man: { w: 64, h: 64, cols: 8, rows: 2 },
  fire: { w: 64, h: 64, cols: 6, rows: 1 },
  gate: { w: 40, h: 40, cols: 11, rows: 3 },
  switch: { w: 16, h: 16, cols: 4, rows: 4 },
  box: { w: 44, h: 32, cols: 10, rows: 3 },
  tile: { w: 8, h: 8, cols: 44, rows: 35 },
};

export const TILE_FRAMES = {
  floor: 88,
  floorAlt: 89,
  wall: 62,
  wallTop: 39 * 44 + 18,
};

export const PLAYER_FRAMES = {
  idle: [0, 1, 2, 3],
  run: [32, 33, 34, 35, 36, 37, 38, 39],
  pick: [88, 89],
};

export const MAX_VEL = { x: 96, y: 72 };
export const ACCEL = { x: 10, y: 8 };

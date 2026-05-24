/** Спрайтшит Алдар Көсе — PNG 677×369, прозрачный фон, 3 ряда анимаций. */
export const ALDAR_ASSET = '/assets/aldar/aldar_sheet.png';

/** Раскладка: idle (5), walk (6), action (6). Подписи WALK/ACTION слева — startX их не захватывает. */
export const ALDAR_SHEET = {
  startX: 42,
  frameWidth: 108,
  rows: [
    { y: 58, height: 90, cols: 5 },
    { y: 158, height: 90, cols: 6 },
    { y: 258, height: 94, cols: 6 },
  ] as const,
};

export const ALDAR_FRAMES = {
  idle: [0, 1, 2, 3, 4],
  walk: [5, 6, 7, 8, 9, 10],
  wave: [11, 12],
  attack: [13, 14, 15, 16],
  pick: [11, 12],
};

export const ALDAR_SCALE = 0.45;
export const ALDAR_ORIGIN_Y = 0.92;

const ALDAR_TEXTURE_VERSION = 6;

const SHEET_W = 677;
const SHEET_H = 369;

export function aldarFrameKey(index: number): string {
  return `aldar_v${ALDAR_TEXTURE_VERSION}_f${index}`;
}

function getRowCol(index: number): { row: number; col: number } {
  if (index <= 4) return { row: 0, col: index };
  if (index <= 10) return { row: 1, col: index - 5 };
  return { row: 2, col: index - 11 };
}

export function getAldarCrop(index: number): { sx: number; sy: number; w: number; h: number } {
  const { row, col } = getRowCol(index);
  const r = ALDAR_SHEET.rows[row];
  const safeCol = Math.min(Math.max(col, 0), r.cols - 1);

  const sx = ALDAR_SHEET.startX + safeCol * ALDAR_SHEET.frameWidth;
  const sy = r.y;
  const w = Math.max(1, Math.min(ALDAR_SHEET.frameWidth, SHEET_W - sx));
  const h = Math.max(1, Math.min(r.height, SHEET_H - sy));

  return { sx, sy, w, h };
}

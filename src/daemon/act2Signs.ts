/** Таблички-указатели на act_2 (мировые координаты). */
export interface Act2Sign {
  x: number;
  y: number;
  /** Направление на табличке в мире. */
  direction: string;
  flipX?: boolean;
}

/** 21 указатель вдоль всего кладбища (координаты по кострам и тропе). */
export const ACT2_WAYPOINT_SIGNS: Act2Sign[] = [
  { x: 160, y: 263, direction: '→ на восток' },
  { x: 285, y: 151, direction: '→ к костру' },
  { x: 410, y: 151, direction: '→ дальше по тропе' },
  { x: 534, y: 72, direction: '→ на восток' },
  { x: 659, y: 72, direction: '→ к воротам' },
  { x: 784, y: 294, direction: '↓ вниз по склону' },
  { x: 909, y: 294, direction: '→ дальше' },
  { x: 1034, y: 294, direction: '→ на восток' },
  { x: 1158, y: 175, direction: '→ по тропе' },
  { x: 1283, y: 175, direction: '→ к мосту' },
  { x: 1408, y: 175, direction: '→ дальше' },
  { x: 1533, y: 182, direction: '→ на восток' },
  { x: 1658, y: 486, direction: '↓ в нижний ярус' },
  { x: 1782, y: 407, direction: '→ к костру' },
  { x: 1907, y: 407, direction: '→ дальше' },
  { x: 2032, y: 494, direction: '→ на восток' },
  { x: 2157, y: 494, direction: '→ по тропе' },
  { x: 2282, y: 494, direction: '→ к воротам' },
  { x: 2406, y: 302, direction: '↑ наверх' },
  { x: 2531, y: 302, direction: '→ к боссу' },
  { x: 2656, y: 567, direction: '→ финал уровня', flipX: true },
];

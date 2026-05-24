/** Убирает оставшиеся непрозрачные чёрные пиксели (артефакты remove-bg). */
export function stripNearBlack(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  if (width <= 0 || height <= 0) return;

  const { data } = ctx.getImageData(0, 0, width, height);

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const a = data[i + 3];
    if (a < 8) continue;
    if (r < 24 && g < 24 && b < 24) {
      data[i + 3] = 0;
    }
  }

  ctx.putImageData(new ImageData(data, width, height), 0, 0);
}

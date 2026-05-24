import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'fs';
import { resolve } from 'path';

describe('Build smoke tests', () => {
  it('dist/index.html exists and references game container', () => {
    const indexPath = resolve(__dirname, '../dist/index.html');
    expect(existsSync(indexPath)).toBe(true);
    const html = readFileSync(indexPath, 'utf-8');
    expect(html).toContain('game-container');
    expect(html).toContain('parasite-hud');
  });

  it('dist has bundled JS assets', () => {
    const distDir = resolve(__dirname, '../dist/assets');
    expect(existsSync(distDir)).toBe(true);
    const files = readFileSync(resolve(__dirname, '../dist/index.html'), 'utf-8');
    expect(files).toMatch(/assets\/index-.*\.js/);
  });

  it('all level data files are valid JSON', () => {
    const levels = ['zone1', 'zone2', 'zone3', 'zone4'];
    levels.forEach((zone) => {
      const path = resolve(__dirname, `../src/data/levels/${zone}.json`);
      const data = JSON.parse(readFileSync(path, 'utf-8'));
      expect(data.objects.length).toBeGreaterThan(0);
      expect(data.spawnX).toBeDefined();
    });
  });

  it('dialogue data has required zones', () => {
    const path = resolve(__dirname, '../src/data/dialogues/all.json');
    const dialogues = JSON.parse(readFileSync(path, 'utf-8'));
    const ids = dialogues.map((d: { id: string }) => d.id);
    expect(ids).toContain('zone1_intro');
    expect(ids).toContain('zone4_final_choice');
  });
});

import Phaser from 'phaser';

export function generateTextures(scene: Phaser.Scene): void {
  const g = scene.make.graphics({ x: 0, y: 0 }, false);

  // Player - Aldar Kose (gold robe, no beard)
  g.clear();
  g.fillStyle(0xc9a84c);
  g.fillRect(4, 8, 16, 14);
  g.fillStyle(0xd4a574);
  g.fillCircle(12, 6, 5);
  g.fillStyle(0x1a1a2e);
  g.fillRect(6, 22, 5, 6);
  g.fillRect(13, 22, 5, 6);
  g.fillStyle(0x8b4513);
  g.fillRect(18, 10, 3, 16);
  g.generateTexture('player', 24, 32);

  // Albasty - fast shadow spirit
  g.clear();
  g.fillStyle(0x2a0845);
  g.fillTriangle(8, 0, 16, 24, 0, 24);
  g.fillStyle(0xff0044);
  g.fillCircle(6, 8, 2);
  g.fillCircle(12, 8, 2);
  g.generateTexture('albasty', 16, 28);

  // Jeztyrnak - copper claws
  g.clear();
  g.fillStyle(0x4a0080);
  g.fillRect(4, 4, 20, 24);
  g.fillStyle(0xb87333);
  g.fillRect(0, 16, 6, 12);
  g.fillRect(22, 16, 6, 12);
  g.fillStyle(0xff0044);
  g.fillRect(8, 6, 4, 3);
  g.fillRect(16, 6, 4, 3);
  g.generateTexture('jeztyrnak', 28, 32);

  // Lost soul
  g.clear();
  g.fillStyle(0x6688aa, 0.6);
  g.fillEllipse(8, 12, 14, 20);
  g.fillStyle(0xa8d8f0);
  g.fillCircle(8, 8, 4);
  g.generateTexture('lost_soul', 16, 24);

  // Mystan Kempir
  g.clear();
  g.fillStyle(0x3a3a4a);
  g.fillRect(2, 8, 16, 18);
  g.fillStyle(0x888888);
  g.fillCircle(10, 6, 6);
  g.fillStyle(0xffffff);
  g.fillRect(4, 4, 12, 3);
  g.generateTexture('mystan', 20, 28);

  // Fire / Oshak
  g.clear();
  g.fillStyle(0x8b4513);
  g.fillRect(4, 20, 16, 6);
  g.fillStyle(0xff6600);
  g.fillTriangle(12, 0, 4, 20, 20, 20);
  g.fillStyle(0xffcc00);
  g.fillTriangle(12, 6, 8, 18, 16, 18);
  g.generateTexture('fire', 24, 28);

  // Chest
  g.clear();
  g.fillStyle(0x8b6914);
  g.fillRect(2, 6, 20, 14);
  g.fillStyle(0xc9a84c);
  g.fillRect(2, 6, 20, 4);
  g.fillRect(10, 10, 4, 6);
  g.generateTexture('chest', 24, 22);

  // Gate
  g.clear();
  g.fillStyle(0x3a3a4a);
  g.fillRect(0, 0, 8, 32);
  g.fillRect(24, 0, 8, 32);
  g.fillRect(0, 0, 32, 6);
  g.fillStyle(0xc9a84c);
  g.fillRect(12, 10, 8, 8);
  g.generateTexture('gate', 32, 32);

  // Tumar amulet
  g.clear();
  g.fillStyle(0xc9a84c);
  g.fillCircle(8, 8, 7);
  g.fillStyle(0x1a1a2e);
  g.fillCircle(8, 8, 4);
  g.fillStyle(0xc9a84c);
  g.fillRect(7, 14, 2, 4);
  g.generateTexture('tumar_item', 16, 20);

  // Anchor symbol (sacred ornament)
  g.clear();
  g.fillStyle(0xc9a84c);
  g.fillRect(6, 0, 4, 16);
  g.fillRect(2, 4, 12, 4);
  g.fillRect(2, 12, 12, 4);
  g.generateTexture('anchor', 16, 16);

  // Platform tiles per zone
  const zoneColors = [
  { name: 'tile_zone1', color: 0x3a3a4a, accent: 0xc9a84c },
  { name: 'tile_zone2', color: 0x0f2044, accent: 0xa8d8f0 },
  { name: 'tile_zone3', color: 0x8b6914, accent: 0xff8800 },
  { name: 'tile_zone4', color: 0x080808, accent: 0x4a0000 },
  ];

  zoneColors.forEach(({ name, color, accent }) => {
    g.clear();
    g.fillStyle(color);
    g.fillRect(0, 0, 16, 16);
    g.fillStyle(accent, 0.3);
    g.fillRect(0, 0, 16, 2);
    g.fillRect(0, 14, 16, 2);
    g.lineStyle(1, accent, 0.5);
    g.strokeRect(0, 0, 16, 16);
    g.generateTexture(name, 16, 16);
  });

  // Throne
  g.clear();
  g.fillStyle(0x4a0000);
  g.fillRect(4, 8, 32, 24);
  g.fillStyle(0x080808);
  g.fillRect(0, 0, 40, 12);
  g.fillStyle(0xc9a84c, 0.5);
  g.fillRect(12, 16, 16, 8);
  g.generateTexture('throne', 40, 36);

  // Background particles
  g.clear();
  g.fillStyle(0xc9a84c, 0.3);
  g.fillCircle(2, 2, 2);
  g.generateTexture('particle', 4, 4);

  g.destroy();
}

export function createZoneBackground(
  scene: Phaser.Scene,
  width: number,
  height: number,
  color1: number,
  color2: number,
  tileKey: string,
): void {
  const bg = scene.add.graphics();
  bg.fillGradientStyle(color1, color1, color2, color2, 1);
  bg.fillRect(0, 0, width, height);
  bg.setScrollFactor(0);
  bg.setDepth(-10);

  for (let x = 0; x < width; x += 16) {
    for (let y = 0; y < height; y += 16) {
      if (Math.random() < 0.3) {
        const tile = scene.add.image(x, y, tileKey);
        tile.setAlpha(0.15);
        tile.setScrollFactor(0.2);
        tile.setDepth(-9);
      }
    }
  }
}

import Phaser from 'phaser';
import { TILE_FRAMES } from './daemonConfig';

export function fillFloor(
  scene: Phaser.Scene,
  x: number,
  y: number,
  width: number,
  height: number,
  depth = -5,
): Phaser.GameObjects.Group {
  const group = scene.add.group();
  for (let px = x; px < x + width; px += 8) {
    for (let py = y; py < y + height; py += 8) {
      const frame = ((px + py) / 8) % 2 === 0 ? TILE_FRAMES.floor : TILE_FRAMES.floorAlt;
      const tile = scene.add.image(px, py, 'tiles_sheet', frame).setOrigin(0).setDepth(depth);
      group.add(tile);
    }
  }
  return group;
}

export function buildWallsFromRect(
  scene: Phaser.Scene,
  walls: Phaser.Physics.Arcade.StaticGroup,
  x: number,
  y: number,
  width: number,
  height: number,
): void {
  const thickness = 16;
  const rects = [
    { rx: x, ry: y - thickness, rw: width, rh: thickness },
    { rx: x, ry: y + height, rw: width, rh: thickness },
    { rx: x - thickness, ry: y, rw: thickness, rh: height },
    { rx: x + width, ry: y, rw: thickness, rh: height },
  ];
  rects.forEach(({ rx, ry, rw, rh }) => {
    for (let px = rx; px < rx + rw; px += 8) {
      for (let py = ry; py < ry + rh; py += 8) {
        const wall = walls.create(px + 4, py + 4, 'tiles_sheet', TILE_FRAMES.wall) as Phaser.Physics.Arcade.Sprite;
        wall.setDisplaySize(8, 8).refreshBody();
        wall.setDepth(-2);
      }
    }
  });
}

export function addZoneBackground(
  scene: Phaser.Scene,
  key: string,
  worldW: number,
  worldH: number,
): Phaser.GameObjects.Image {
  const bg = scene.add.image(worldW / 2, worldH / 2, key);
  bg.setDisplaySize(worldW, worldH);
  bg.setDepth(-20);
  bg.setScrollFactor(1);
  return bg;
}

export function attachPlayerLight(
  scene: Phaser.Scene,
  player: Phaser.GameObjects.Sprite,
): Phaser.GameObjects.Image {
  const light = scene.add.image(player.x, player.y, 'player_light');
  light.setBlendMode(Phaser.BlendModes.ADD);
  light.setAlpha(0.55);
  light.setScale(0.5);
  light.setDepth(15);
  scene.events.on('update', () => {
    light.setPosition(player.x, player.y - 8);
  });
  return light;
}

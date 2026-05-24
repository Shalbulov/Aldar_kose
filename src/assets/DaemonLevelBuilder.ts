import Phaser from 'phaser';

export interface DaemonLevelConfig {
  worldWidth: number;
  worldHeight: number;
  pathY: number;
  bgKey: string;
  enableRain: boolean;
}

export interface DaemonLevelResult {
  pathY: number;
  rainSystem?: RainSystem;
  lightHandle?: TorchLight;
}

/** Строит уровень в стиле Daemon-vs-Demon act_2: фон grave/hell, каменная тропа, стены. */
export function buildDaemonLevel(
  scene: Phaser.Scene,
  config: DaemonLevelConfig,
  platforms: Phaser.Physics.Arcade.StaticGroup,
): DaemonLevelResult {
  const { worldWidth, pathY, bgKey, enableRain } = config;

  scene.cameras.main.setBackgroundColor('#060608');

  paintBackground(scene, worldWidth, pathY, bgKey);

  // Каменная дорожка (path_1 из tileset: 64×12)
  for (let x = 16; x < worldWidth - 16; x += 64) {
    const path = scene.add.image(x + 32, pathY, 'path_stone').setDepth(-15);
    path.setPipeline('Light2D');
  }

  // Верхняя и нижняя границы коридора
  const borderH = 36;
  const topBorder = scene.add.rectangle(worldWidth / 2, pathY - 52, worldWidth, borderH, 0x0c1418, 1);
  topBorder.setDepth(-18);
  topBorder.setPipeline('Light2D');
  const botBorder = scene.add.rectangle(worldWidth / 2, pathY + 52, worldWidth, borderH, 0x0c1418, 1);
  botBorder.setDepth(-18);
  botBorder.setPipeline('Light2D');

  // Коллизии — невидимые стены коридора
  for (let x = 8; x < worldWidth; x += 16) {
    const topWall = platforms.create(x, pathY - 44, 'path_stone') as Phaser.Physics.Arcade.Sprite;
    topWall.setVisible(false);
    topWall.setDisplaySize(16, 8).refreshBody();
    const botWall = platforms.create(x, pathY + 44, 'path_stone') as Phaser.Physics.Arcade.Sprite;
    botWall.setVisible(false);
    botWall.setDisplaySize(16, 8).refreshBody();
  }

  const rainSystem = enableRain ? new RainSystem(scene) : undefined;
  const lightHandle = new TorchLight(scene);

  return { pathY, rainSystem, lightHandle };
}

function paintBackground(scene: Phaser.Scene, worldWidth: number, pathY: number, bgKey: string): void {
  if (bgKey === 'bg_grave') {
    const tex = scene.textures.get('bg_grave');
    const tw = tex.getSourceImage().width || 24;
    const th = tex.getSourceImage().height || 13;
    for (let x = 0; x < worldWidth + tw; x += tw) {
      for (let y = pathY - 130; y < pathY + 130; y += th) {
        const tile = scene.add.image(x, y, 'bg_grave').setOrigin(0, 0).setDepth(-50);
        tile.setPipeline('Light2D');
      }
    }
    return;
  }

  if (bgKey === 'bg_platform') {
    const fullW = scene.textures.get('bg_hell').getSourceImage().width || 320;
    const fullH = scene.textures.get('bg_hell').getSourceImage().height || 180;
    for (let x = 0; x < worldWidth + fullW; x += fullW) {
      const bg = scene.add.image(x, pathY - fullH * 0.5, 'bg_hell').setOrigin(0, 0).setDepth(-50);
      bg.setPipeline('Light2D');
    }
    for (let x = 0; x < worldWidth + 131; x += 131) {
      const plat = scene.add.image(x, pathY - 24, 'bg_platform').setOrigin(0, 0).setDepth(-48);
      plat.setPipeline('Light2D');
    }
    return;
  }

  const fullW = scene.textures.get('bg_hell').getSourceImage().width || 320;
  const fullH = scene.textures.get('bg_hell').getSourceImage().height || 180;
  for (let x = 0; x < worldWidth + fullW; x += fullW) {
    const bg = scene.add.image(x, pathY - fullH * 0.5, bgKey).setOrigin(0, 0).setDepth(-50);
    bg.setPipeline('Light2D');
  }
}

/** Дождь как в Daemon-vs-Demon — капли следуют за игроком. */
export class RainSystem {
  private scene: Phaser.Scene;
  private drops: Phaser.GameObjects.Sprite[] = [];
  private extent = { x: 240, y: 135 };
  private originX = 0;
  private originY = 0;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    for (let i = 0; i < 180; i++) {
      const drop = scene.add.sprite(0, 0, 'rain_drop', Phaser.Math.Between(0, 26));
      drop.setAlpha(Phaser.Math.FloatBetween(0.05, 0.35));
      drop.setDepth(40);
      drop.setScale(0.035);
      drop.setPipeline('Light2D');
      this.drops.push(drop);
    }
  }

  update(playerX: number, playerY: number): void {
    this.originX = playerX;
    this.originY = playerY + 50;
    this.drops.forEach((drop) => {
      drop.y += 2 + drop.alpha * 4;
      if (drop.y > this.originY + this.extent.y) {
        this.resetDrop(drop);
      }
    });
  }

  private resetDrop(drop: Phaser.GameObjects.Sprite): void {
    drop.setPosition(
      this.originX + Phaser.Math.Between(-this.extent.x, this.extent.x),
      this.originY + Phaser.Math.Between(-this.extent.y, this.extent.y),
    );
    drop.setFrame(Phaser.Math.Between(0, 26));
    drop.setAlpha(Phaser.Math.FloatBetween(0.05, 0.35));
  }

  destroy(): void {
    this.drops.forEach((d) => d.destroy());
    this.drops = [];
  }
}

/** Факел игрока + затемнение мира (Light2D как в Godot). */
export class TorchLight {
  private scene: Phaser.Scene;
  private light: Phaser.GameObjects.Light.Light | null = null;
  private glow: Phaser.GameObjects.Image | null = null;
  private target: Phaser.GameObjects.Sprite | null = null;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    if (scene.lights) {
      scene.lights.enable();
      scene.lights.setAmbientColor(0x080810);
      this.light = scene.lights.addLight(0, 0, 100, 0xffcc88, 1.8);
    }
    scene.events.on('update', this.onUpdate, this);
  }

  follow(target: Phaser.GameObjects.Sprite): void {
    this.target = target;
    if (!this.glow) {
      this.glow = this.scene.add.image(target.x, target.y, 'player_light');
      this.glow.setBlendMode(Phaser.BlendModes.ADD);
      this.glow.setAlpha(0.45);
      this.glow.setScale(0.55);
      this.glow.setDepth(35);
      this.glow.setPipeline('Light2D');
    }
  }

  applyPipeline(obj: Phaser.GameObjects.GameObject): void {
    if ('setPipeline' in obj && typeof (obj as Phaser.GameObjects.Sprite).setPipeline === 'function') {
      (obj as Phaser.GameObjects.Sprite).setPipeline('Light2D');
    }
  }

  private onUpdate(): void {
    if (!this.target) return;
    if (this.light) {
      this.light.setPosition(this.target.x, this.target.y - 6);
    }
    if (this.glow) {
      this.glow.setPosition(this.target.x, this.target.y - 6);
    }
  }

  destroy(): void {
    this.scene.events.off('update', this.onUpdate, this);
    this.glow?.destroy();
    if (this.light && this.scene.lights) {
      this.scene.lights.removeLight(this.light);
    }
  }
}

/** Вырезает path_stone из tileset после загрузки. */
export function createTilesetTextures(scene: Phaser.Scene): void {
  if (scene.textures.exists('path_stone')) return;

  const src = scene.textures.get('tileset_full').getSourceImage() as HTMLImageElement;
  if (!src) return;

  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 12;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(src, 0, 1, 64, 12, 0, 0, 64, 12);
  scene.textures.addCanvas('path_stone', canvas);
}

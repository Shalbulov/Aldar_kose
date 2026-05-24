import Phaser from 'phaser';
import type { Act2Sign } from './act2Signs';

const INTERACT_RADIUS = 42;

/** Интерактивная табличка на уровне. */
export class Act2SignPost extends Phaser.GameObjects.Container {
  readonly config: Act2Sign;
  private readonly zone: Phaser.GameObjects.Zone;

  constructor(scene: Phaser.Scene, config: Act2Sign) {
    super(scene, config.x, config.y);
    this.config = config;

    const sign = scene.add.image(0, 0, 'hell_sign');
    sign.setScale(0.55);
    sign.setFlipX(config.flipX ?? false);
    if (scene.textures.exists('tiles_sheet')) {
      sign.setPipeline('Light2D');
    }
    this.add(sign);

    scene.add.text(0, -16, config.direction, {
      fontFamily: 'monospace',
      fontSize: '10px',
      color: '#f0e6c8',
      stroke: '#1a1008',
      strokeThickness: 2,
    }).setOrigin(0.5);

    this.zone = scene.add.zone(config.x, config.y, INTERACT_RADIUS * 2, INTERACT_RADIUS * 2);
    this.setDepth(22);
    scene.add.existing(this);
  }

  isPlayerNear(px: number, py: number): boolean {
    return Phaser.Math.Distance.Between(px, py, this.config.x, this.config.y) <= INTERACT_RADIUS;
  }

  destroy(fromScene?: boolean): void {
    this.zone.destroy(fromScene);
    super.destroy(fromScene);
  }
}

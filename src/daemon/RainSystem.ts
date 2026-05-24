import Phaser from 'phaser';

export class RainSystem {
  private drops: Phaser.GameObjects.Sprite[] = [];
  private extent = { x: 240, y: 135 };
  private originX = 0;
  private originY = 0;

  constructor(scene: Phaser.Scene) {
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
      if (drop.y > this.originY + this.extent.y) this.resetDrop(drop);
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

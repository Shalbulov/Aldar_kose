import Phaser from 'phaser';

export class DaemonCamera {
  private scene: Phaser.Scene;
  private target: Phaser.GameObjects.GameObject | null = null;
  private shakeTimer = 0;
  private shakeDuration = 0;
  private shakeIntensity = 0;
  private shakeOffset = { x: 0, y: 0 };
  private lastOffset = { x: 0, y: 0 };

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  follow(gameObject: Phaser.GameObjects.GameObject): void {
    this.target = gameObject;
  }

  update(): void {
    const cam = this.scene.cameras.main;
    if (this.target) {
      const spr = this.target as Phaser.GameObjects.Sprite;
      const x = Math.round(spr.x - cam.width / 2);
      const y = Math.round(spr.y - cam.height / 2);
      cam.setScroll(x, y);
    }

    if (this.shakeTimer > 0) {
      this.shakeTimer -= this.scene.game.loop.delta / 1000;
      const intensity = this.shakeIntensity * (this.shakeTimer / this.shakeDuration);
      this.shakeOffset.x = (Math.random() * 2 - 1) * intensity;
      this.shakeOffset.y = (Math.random() * 2 - 1) * intensity;
      cam.setScroll(
        cam.scrollX + this.shakeOffset.x - this.lastOffset.x,
        cam.scrollY + this.shakeOffset.y - this.lastOffset.y,
      );
      this.lastOffset = { ...this.shakeOffset };
      if (this.shakeTimer <= 0) {
        cam.setScroll(cam.scrollX - this.lastOffset.x, cam.scrollY - this.lastOffset.y);
        this.lastOffset = { x: 0, y: 0 };
      }
    }
  }

  shake(duration = 0.5, amplitude = 4): void {
    this.shakeDuration = duration;
    this.shakeTimer = duration;
    this.shakeIntensity = amplitude;
  }

  setBounds(x: number, y: number, w: number, h: number): void {
    this.scene.cameras.main.setBounds(x, y, w, h);
  }
}

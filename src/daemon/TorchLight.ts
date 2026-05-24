import Phaser from 'phaser';

/** Освещение уровня: общий свет + точечные у костров (без факела под игроком). */
export class TorchLight {
  private scene: Phaser.Scene;
  private readonly fireGlows: Phaser.GameObjects.Image[] = [];

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    if (scene.lights) {
      scene.lights.enable();
      // Достаточно света, чтобы видеть карту; костры всё ещё чуть подсвечивают.
      scene.lights.setAmbientColor(0x909098);
    }
  }

  /** Раньше вешал факел на игрока — оставлено пустым для совместимости. */
  follow(_target: Phaser.GameObjects.Components.Transform & Phaser.GameObjects.GameObject): void {}

  addFireLight(x: number, y: number): void {
    if (!this.scene.lights) return;
    this.scene.lights.addLight(x, y, 48, 0xff8833, 0.65);
    const glow = this.scene.add.image(x, y, 'small_light');
    glow.setBlendMode(Phaser.BlendModes.ADD);
    glow.setAlpha(0.18);
    glow.setScale(0.35);
    glow.setDepth(34);
    glow.setPipeline('Light2D');
    this.fireGlows.push(glow);
  }

  destroy(): void {
    this.fireGlows.forEach((g) => g.destroy());
    this.fireGlows.length = 0;
  }
}

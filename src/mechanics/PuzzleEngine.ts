import Phaser from 'phaser';

export class PuzzleEngine {
  private scene: Phaser.Scene;
  private switches: Map<string, boolean> = new Map();
  private onComplete?: () => void;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  registerSwitch(id: string, initial = false): void {
    this.switches.set(id, initial);
  }

  toggleSwitch(id: string): boolean {
    const current = this.switches.get(id) ?? false;
    this.switches.set(id, !current);
    return !current;
  }

  getSwitch(id: string): boolean {
    return this.switches.get(id) ?? false;
  }

  checkPattern(required: string[]): boolean {
    return required.every((id) => this.switches.get(id) === true);
  }

  setOnComplete(callback: () => void): void {
    this.onComplete = callback;
  }

  tryComplete(required: string[]): boolean {
    if (this.checkPattern(required)) {
      this.onComplete?.();
      return true;
    }
    return false;
  }

  createOrnamentSwitch(x: number, y: number, id: string, color: number): Phaser.GameObjects.Rectangle {
    this.registerSwitch(id, false);
    const rect = this.scene.add.rectangle(x, y, 16, 16, color);
    rect.setStrokeStyle(2, 0xc9a84c);
    rect.setInteractive({ useHandCursor: true });
    rect.setData('switchId', id);

    rect.on('pointerdown', () => {
      const active = this.toggleSwitch(id);
      rect.setFillStyle(active ? 0xc9a84c : color);
    });

    return rect;
  }
}

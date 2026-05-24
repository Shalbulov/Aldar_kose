import Phaser from 'phaser';
import { registerBootAssets, createGameAnimations } from '../assets/AssetLoader';
import { SoundManager } from '../audio/SoundManager';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload(): void {
    const bar = this.add.graphics();
    const box = this.add.rectangle(160, 90, 200, 12, 0x1a1a2e).setStrokeStyle(1, 0xc9a84c);
    const text = this.add.text(160, 70, 'Жер Асты жүктелуде...', {
      fontFamily: 'Unbounded, sans-serif',
      fontSize: '8px',
      color: '#c9a84c',
    }).setOrigin(0.5);

    this.load.on('progress', (v: number) => {
      bar.clear();
      bar.fillStyle(0xc9a84c);
      bar.fillRect(60, 86, 200 * v, 8);
    });

    registerBootAssets(this);
  }

  create(): void {
    createGameAnimations(this);
    SoundManager.init();
    this.scene.start('MenuScene');
  }
}

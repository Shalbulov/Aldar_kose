import Phaser from 'phaser';
import { daemonSound } from '../DaemonSound';

export class DaemonStartScene extends Phaser.Scene {
  constructor() {
    super('DaemonStart');
  }

  create(): void {
    this.cameras.main.setBackgroundColor('#000000');
    daemonSound.playMusic('mus_gameoff');

    this.add.text(160, 80, 'Алдар Косе', {
      fontFamily: 'monospace',
      fontSize: '12px',
      color: '#aaaaaa',
    }).setOrigin(0.5);

    this.add.text(160, 110, 'Press any key', {
      fontFamily: 'monospace',
      fontSize: '8px',
      color: '#666666',
    }).setOrigin(0.5);

    this.input.keyboard?.once('keydown', () => {
      this.scene.start('DaemonIntro');
    });
    this.input.once('pointerdown', () => this.scene.start('DaemonIntro'));
  }
}

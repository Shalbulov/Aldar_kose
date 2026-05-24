import Phaser from 'phaser';
import { registerDaemonAssets, createDaemonAnimations } from '../AssetLoader';
import { daemonSound } from '../DaemonSound';

export class DaemonBootScene extends Phaser.Scene {
  constructor() {
    super('DaemonBoot');
  }

  preload(): void {
    const bar = this.add.graphics();
    const status = this.add.text(160, 100, '', {
      fontFamily: 'monospace',
      fontSize: '7px',
      color: '#aa4444',
      align: 'center',
    }).setOrigin(0.5);

    this.add.text(160, 70, 'Алдар Косе', {
      fontFamily: 'monospace',
      fontSize: '10px',
      color: '#cccccc',
    }).setOrigin(0.5);

    this.load.on('progress', (v: number) => {
      bar.clear();
      bar.fillStyle(0x888888);
      bar.fillRect(60, 86, 200 * v, 8);
    });

    this.load.on('loaderror', (file: Phaser.Loader.File) => {
      console.error('[Boot] asset failed:', file.key, file.url);
      status.setText(`Ошибка: ${file.key}`);
    });

    registerDaemonAssets(this);
  }

  create(): void {
    try {
      createDaemonAnimations(this);
      daemonSound.init();
      this.scene.start('DaemonStart');
    } catch (err) {
      console.error('[Boot] create failed:', err);
      this.add.text(160, 100, 'Ошибка загрузки — F5', {
        fontFamily: 'monospace',
        fontSize: '8px',
        color: '#ff6666',
      }).setOrigin(0.5);
    }
  }
}

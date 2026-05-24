import Phaser from 'phaser';
import { daemonGame } from '../DaemonGame';
import { daemonSound } from '../DaemonSound';

export class DaemonAct3Scene extends Phaser.Scene {
  constructor() {
    super('DaemonAct3');
  }

  create(): void {
    this.cameras.main.setBackgroundColor('#120808');
    this.add.image(0, 0, 'bg_hell').setOrigin(0, 0);

    for (let i = 0; i < 8; i++) {
      const demon = this.add.sprite(40 + i * 35, 80 + (i % 3) * 25, 'monster_1_sheet', 0);
      demon.setScale(0.7);
      demon.setPipeline('Light2D');
      demon.setTint(0x884444);
    }

    const player = this.add.sprite(160, 120, 'player_sheet', 0);
    player.setScale(0.9);
    player.setPipeline('Light2D');
    player.setTint(0xff4444);

    this.add.text(160, 155, 'You became Satan.', {
      fontFamily: 'monospace',
      fontSize: '9px',
      color: '#ff6666',
    }).setOrigin(0.5);

    this.add.text(160, 168, 'Press J to return to menu', {
      fontFamily: 'monospace',
      fontSize: '8px',
      color: '#888888',
    }).setOrigin(0.5);

    daemonSound.stopAll();
    daemonSound.playMusic('mus_intro');

    this.input.keyboard?.once('keydown-J', () => {
      daemonGame.reset();
      localStorage.removeItem('daemon_vs_demon_save');
      this.scene.start('DaemonIntro');
    });
  }
}

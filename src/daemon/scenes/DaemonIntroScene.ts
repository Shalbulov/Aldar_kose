import Phaser from 'phaser';
import { daemonGame, hasDaemonSave, loadDaemonGame } from '../DaemonGame';
import { daemonSound } from '../DaemonSound';
import { Act } from '../daemonConfig';

export class DaemonIntroScene extends Phaser.Scene {
  private menuIndex = 0;
  private readonly items = ['New Game', 'Continue', 'Controls'];

  constructor() {
    super('DaemonIntro');
  }

  create(): void {
    this.cameras.main.setBackgroundColor('#0a0a12');

    this.add.text(160, 50, 'Алдар Косе', {
      fontFamily: 'monospace',
      fontSize: '14px',
      color: '#e8e0d0',
    }).setOrigin(0.5);

    const playerAnim = this.add.sprite(160, 115, 'intro_anim', 0);
    playerAnim.setScale(1.2);
    playerAnim.setAlpha(0);
    this.tweens.add({
      targets: playerAnim,
      alpha: 1,
      duration: 500,
      delay: 2500,
      onComplete: () => playerAnim.play('intro_player'),
    });

    daemonSound.playMusic('mus_intro');

    this.time.delayedCall(3200, () => this.renderMenu());

    this.input.keyboard?.on('keydown-UP', () => {
      this.menuIndex = (this.menuIndex + this.items.length - 1) % this.items.length;
      this.renderMenu();
    });
    this.input.keyboard?.on('keydown-DOWN', () => {
      this.menuIndex = (this.menuIndex + 1) % this.items.length;
      this.renderMenu();
    });
    this.input.keyboard?.on('keydown-ENTER', () => this.selectItem());
    this.input.keyboard?.on('keydown-SPACE', () => this.selectItem());
  }

  private renderMenu(): void {
    const existing = this.children.getByName('menu');
    existing?.destroy();
    const menu = this.add.container(160, 150);
    menu.setName('menu');
    menu.setAlpha(0);
    this.tweens.add({ targets: menu, alpha: 1, duration: 400 });
    this.items.forEach((label, i) => {
      const disabled = label === 'Continue' && !hasDaemonSave();
      const color = i === this.menuIndex ? '#ffffff' : '#666666';
      menu.add(
        this.add.text(0, i * 14, disabled ? `${label} (—)` : label, {
          fontFamily: 'monospace',
          fontSize: '9px',
          color: disabled ? '#333333' : color,
        }).setOrigin(0.5),
      );
    });
  }

  private selectItem(): void {
    const item = this.items[this.menuIndex];
    if (item === 'Continue' && !hasDaemonSave()) return;
    if (item === 'Controls') {
      this.scene.launch('DaemonControls');
      return;
    }
    if (item === 'Continue' && loadDaemonGame()) {
      if (daemonGame.curAct === Act.HELL) this.scene.start('DaemonAct1');
      else this.scene.start('DaemonAct2');
      return;
    }
    daemonGame.reset();
    daemonGame.playerChar = 1;
    this.scene.start('DaemonAct1');
  }
}

export class DaemonControlsScene extends Phaser.Scene {
  constructor() {
    super('DaemonControls');
  }

  create(): void {
    this.add.rectangle(160, 90, 280, 140, 0x000000, 0.85);
    this.add.image(160, 90, 'controls_img').setScale(0.45);
    this.add.text(160, 155, 'ESC — back', {
      fontFamily: 'monospace',
      fontSize: '8px',
      color: '#888888',
    }).setOrigin(0.5);
    this.input.keyboard?.once('keydown-ESC', () => this.scene.stop());
  }
}

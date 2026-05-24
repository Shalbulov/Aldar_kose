import Phaser from 'phaser';
import { daemonGame, saveDaemonGame } from '../DaemonGame';
import { daemonSound } from '../DaemonSound';
import { Act, PlayerChar } from '../daemonConfig';
import { AldarPlayerVisual } from '../AldarPlayerVisual';

export class DaemonAct1Scene extends Phaser.Scene {
  private lineIndex = 0;
  private readonly lines = [
    'You wake in Hell.',
    'A demon at the desk mocks you.',
    '"Go to the graveyard. Find what you lost."',
    'You receive a sword.',
    '[Press SPACE to continue]',
  ];

  constructor() {
    super('DaemonAct1');
  }

  create(): void {
    daemonGame.curAct = Act.HELL;
    this.cameras.main.setBackgroundColor('#1a1414');

    this.add.image(0, -52, 'bg_hell').setOrigin(0, 0);
    this.add.image(165, 109, 'bg_platform').setOrigin(0.5, 1);

    const sign = this.add.image(129, 87, 'hell_sign');
    sign.setCrop(4, 2, 47, 48);

    const demon = this.add.sprite(205, 107, 'platform_demon', 12);
    demon.setOrigin(0.5, 0.85);
    demon.play('demon_desk_idle');

    const player = new AldarPlayerVisual(this, 160, 106, 15);
    player.setFacingRight(true);

    const text = this.add.text(160, 160, '', {
      fontFamily: 'monospace',
      fontSize: '8px',
      color: '#cccccc',
      wordWrap: { width: 280 },
      align: 'center',
    }).setOrigin(0.5);

    daemonSound.playMusic('mus_intro');
    daemonSound.playAmbient('amb_hell');

    const showLine = (): void => {
      text.setText(this.lines[this.lineIndex] ?? '');
    };
    showLine();

    this.input.keyboard?.on('keydown-SPACE', () => {
      this.lineIndex++;
      if (this.lineIndex >= this.lines.length) {
        daemonGame.playerChar = PlayerChar.HUMAN_SWORD;
        daemonGame.curAct = Act.GRAVEYARD;
        saveDaemonGame();
        this.scene.start('DaemonAct2');
        return;
      }
      showLine();
    });
  }
}

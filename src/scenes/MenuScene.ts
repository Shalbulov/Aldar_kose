import Phaser from 'phaser';
import { gameManager } from '../core/GameManager';
import { SaveSystem } from '../core/SaveSystem';
import { parasiteHUD } from '../ui/ParasiteHUD';
import { SoundManager } from '../audio/SoundManager';
import { GAME_WIDTH, GAME_HEIGHT } from '../assets/daemonConfig';

export class MenuScene extends Phaser.Scene {
  constructor() {
    super('MenuScene');
  }

  create(): void {
    document.getElementById('dom-hud')?.classList.add('hidden');
    this.cameras.main.setBackgroundColor('#0d0d14');

    this.add.text(GAME_WIDTH / 2, 55, 'Алдар Косе', {
      fontFamily: 'Unbounded, sans-serif',
      fontSize: '14px',
      color: '#e8e0d0',
    }).setOrigin(0.5);

    const btnStyle = {
      fontFamily: 'Unbounded, sans-serif',
      fontSize: '8px',
      color: '#e8e0d0',
      backgroundColor: '#1a1a2e',
      padding: { x: 12, y: 6 },
    };

    const newBtn = this.add.text(GAME_WIDTH / 2, 120, 'Новая игра', btnStyle).setOrigin(0.5).setInteractive({ useHandCursor: true });
    newBtn.on('pointerover', () => newBtn.setColor('#c9a84c'));
    newBtn.on('pointerout', () => newBtn.setColor('#e8e0d0'));
    newBtn.on('pointerdown', () => {
      gameManager.newGame();
      parasiteHUD.clearAll();
      SoundManager.playMusic('music_gameplay');
      this.scene.start('Zone1_Threshold');
    });

    if (SaveSystem.hasSave()) {
      const contBtn = this.add.text(GAME_WIDTH / 2, 138, 'Продолжить', btnStyle).setOrigin(0.5).setInteractive({ useHandCursor: true });
      contBtn.on('pointerover', () => contBtn.setColor('#c9a84c'));
      contBtn.on('pointerout', () => contBtn.setColor('#e8e0d0'));
      contBtn.on('pointerdown', () => {
        if (gameManager.loadGame()) {
          parasiteHUD.clearAll();
          SoundManager.playMusic('music_gameplay');
          const zoneScenes: Record<number, string> = {
            1: 'Zone1_Threshold', 2: 'Zone2_Corridors', 3: 'Zone3_Pattern', 4: 'Zone4_Throne',
          };
          this.scene.start(zoneScenes[gameManager.save.zone] ?? 'Zone1_Threshold');
        }
      });
    }

    const controlsBtn = this.add.text(GAME_WIDTH / 2, 156, 'Управление', btnStyle).setOrigin(0.5).setInteractive({ useHandCursor: true });
    controlsBtn.on('pointerdown', () => this.showControls());

    SoundManager.playMusic('music_intro');

    this.add.text(GAME_WIDTH / 2, GAME_HEIGHT - 10, 'Алдар Косе', {
      fontSize: '6px', color: '#555',
    }).setOrigin(0.5);
  }

  private showControls(): void {
    const overlay = document.getElementById('modal-overlay');
    const content = document.getElementById('modal-content');
    if (overlay && content) {
      content.innerHTML = `
        <h2>Управление</h2>
        <p>WASD / Стрелки — движение<br/>
        E — взаимодействие | F — атака<br/>
        Shift — рывок (Зона 3+)<br/>
        I — инвентарь | J — журнал | Tab — Голос</p>
        <button class="dialogue-option" onclick="document.getElementById('modal-overlay').classList.add('hidden')">Закрыть</button>
      `;
      overlay.classList.remove('hidden');
    }
  }
}

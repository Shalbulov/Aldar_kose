import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../assets/daemonConfig';
import { parasiteHUD } from '../ui/ParasiteHUD';
import { gameManager } from '../core/GameManager';

const ENDINGS: Record<string, { title: string; text: string; cssClass: string }> = {
  liberation: {
    title: 'Босану — Освобождение',
    text: 'Алдар разорвал связь с паразитом через подлинные ритуалы Эрлика. Голос рассыпался. Интерфейс очищается. Алдар возвращается в мир живых.\n\nНо иногда он нажимает на кнопки дважды — проверяет, настоящие ли они.',
    cssClass: '',
  },
  absorption: {
    title: 'Жұту — Поглощение',
    text: 'Паразит опередил Алдара. Алdar больше не трикстер. Он — новая маска паразита.\n\nИгра перезапускается. Но что-то изменилось...',
    cssClass: 'absorbed-menu',
  },
  merger: {
    title: 'Бірігу — Слияние',
    text: 'Алдар и паразит не побеждают друг друга. Возникает странный баланс. Алдар выходит из Жер Асты, но с Голосом внутри — теперь это его инструмент.\n\nИли наоборот? Никто не знает.',
    cssClass: 'half-cleaned',
  },
};

export class EndingScene extends Phaser.Scene {
  constructor() {
    super('EndingScene');
  }

  create(data: { ending?: string }): void {
    document.getElementById('dom-hud')?.classList.add('hidden');
    const endingKey = data.ending ?? gameManager.save.ending_type ?? 'merger';
    const ending = ENDINGS[endingKey] ?? ENDINGS.merger;

    this.cameras.main.setBackgroundColor('#0d0d14');

    if (endingKey === 'liberation') {
      parasiteHUD.clearAll();
      document.body.className = '';
    }

    document.body.classList.add(ending.cssClass);

    this.add.text(GAME_WIDTH / 2, 30, ending.title, {
      fontFamily: 'Unbounded, sans-serif',
      fontSize: '16px',
      color: '#c9a84c',
      align: 'center',
      wordWrap: { width: 400 },
    }).setOrigin(0.5);

    const lines = ending.text.split('\n');
    lines.forEach((line, i) => {
      this.add.text(GAME_WIDTH / 2, 70 + i * 24, line, {
        fontFamily: 'Cormorant, serif',
        fontSize: '10px',
        color: '#e8e0d0',
        align: 'center',
        wordWrap: { width: 420 },
      }).setOrigin(0.5);
    });

    const menuBtn = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT - 30, 'В главное меню', {
      fontFamily: 'Unbounded, sans-serif',
      fontSize: '8px',
      color: '#e8e0d0',
      backgroundColor: '#1a1a2e',
      padding: { x: 16, y: 8 },
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    menuBtn.on('pointerover', () => menuBtn.setColor('#c9a84c'));
    menuBtn.on('pointerout', () => menuBtn.setColor('#e8e0d0'));
    menuBtn.on('pointerdown', () => {
      if (endingKey === 'absorption') {
        gameManager.newGame();
      }
      this.scene.start('MenuScene');
    });

    if (endingKey === 'liberation') {
      this.tweens.add({
        targets: menuBtn,
        alpha: { from: 0.5, to: 1 },
        duration: 2000,
        yoyo: true,
        repeat: -1,
      });
    }
  }
}

import Phaser from 'phaser';
import { BaseZoneScene } from './BaseZoneScene';
import { dialogSystem } from '../ui/DialogSystem';
import { gameManager } from '../core/GameManager';
import { determineEnding } from '../core/ParasiteVoice';
import { hud } from '../ui/HUD';
import type { LevelData } from '../core/types';
import zone4 from '../data/levels/zone4.json';

export class Zone4_Throne extends BaseZoneScene {
  private finalChoiceMade = false;
  private throne!: Phaser.GameObjects.Sprite;

  constructor() {
    super('Zone4_Throne');
    this.zoneNumber = 4;
  }

  getLevelData(): LevelData {
    return zone4 as LevelData;
  }

  protected onZoneStart(): void {
    gameManager.corruption.setPhase(3, 'enter_zone_4');

    this.throne = this.add.sprite(this.levelData.width - 120, 240, 'gate_sheet', 5);
    this.throne.setDepth(2);
    this.interactables.push(this.throne);
    this.throne.setData('type', 'throne');

    this.time.delayedCall(1500, () => {
      dialogSystem.play('zone4_intro');
    });

    this.time.delayedCall(5000, () => {
      dialogSystem.play('zone4_reveal');
    });
  }

  protected checkInteractions(): void {
    super.checkInteractions();

    const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, this.throne.x, this.throne.y);
    if (dist < 60) {
      hud.showInteraction('[E] Подойти к трону Эрлика');
      this.nearestInteractable = this.throne;
    }
  }

  protected handleInteraction(obj: Phaser.GameObjects.GameObject): void {
    if (obj.getData('type') === 'throne' && !this.finalChoiceMade) {
      this.showFinalChoice();
      return;
    }
    super.handleInteraction(obj);
  }

  private showFinalChoice(): void {
    this.finalChoiceMade = true;
    dialogSystem.play('zone4_final_choice').then(() => {
      const ending = determineEnding(gameManager.save);
      gameManager.save.ending_type = ending;
      if (ending === 'absorption') {
        gameManager.save.absorbed = true;
      }
      gameManager.persist();
      this.scene.start('EndingScene', { ending });
    });
  }

  protected checkGateProximity(): void {
    /* final zone — no gate */
  }
}

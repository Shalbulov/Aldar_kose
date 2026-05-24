import Phaser from 'phaser';
import { BaseZoneScene } from './BaseZoneScene';
import { dialogSystem } from '../ui/DialogSystem';
import { gameManager } from '../core/GameManager';
import type { LevelData } from '../core/types';
import zone2 from '../data/levels/zone2.json';

export class Zone2_Corridors extends BaseZoneScene {
  private lieTriggered = false;

  constructor() {
    super('Zone2_Corridors');
    this.zoneNumber = 2;
  }

  getLevelData(): LevelData {
    return zone2 as LevelData;
  }

  protected onZoneStart(): void {
    gameManager.save.player_stats.hasDoubleJump = true;
    this.time.delayedCall(1500, () => {
      dialogSystem.play('zone2_intro');
    });
  }

  update(time: number, delta: number): void {
    super.update(time, delta);
    if (this.isGameplayBlocked()) return;

    if (this.player.x > 300 && !this.lieTriggered) {
      this.lieTriggered = true;
      dialogSystem.play('zone2_lie_001');
    }

    if (this.player.x > 500 && this.player.x < 520 && !gameManager.getFlag('found_secret_path')) {
      gameManager.setFlag('found_secret_path');
      gameManager.voice.recordSecretPath();
      gameManager.addJournalEntry('Найден скрытый проход — Голос не упоминал его.');
    }
  }

  protected checkGateProximity(): void {
    if (this.player.x > this.levelData.width - 100 && !this.zoneComplete) {
      if (gameManager.hasItem('truth_stone') || gameManager.getFlag('found_secret_path')) {
        this.completeZone();
        dialogSystem.play('zone2_complete');
      }
    }
  }

  protected interactChest(obj: Phaser.GameObjects.GameObject): void {
    const id = obj.getData('id') as string;
    if (id === 'chest_trap' && !gameManager.getFlag('found_secret_path')) {
      this.player.takeDamage(20);
      gameManager.trust.modify(5);
      dialogSystem.play('zone2_trap');
      return;
    }
    super.interactChest(obj);
  }
}

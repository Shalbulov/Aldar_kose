import { BaseZoneScene } from './BaseZoneScene';
import { dialogSystem } from '../ui/DialogSystem';
import { gameManager } from '../core/GameManager';
import type { LevelData } from '../core/types';
import zone3 from '../data/levels/zone3.json';

export class Zone3_Pattern extends BaseZoneScene {
  private puzzleSolved = false;

  constructor() {
    super('Zone3_Pattern');
    this.zoneNumber = 3;
  }

  getLevelData(): LevelData {
    return zone3 as LevelData;
  }

  protected onZoneStart(): void {
    gameManager.save.player_stats.hasDash = true;
    gameManager.corruption.setPhase(2, 'enter_zone_3');

    this.puzzle.setOnComplete(() => {
      this.puzzleSolved = true;
      gameManager.setFlag('puzzle_solved_zone3');
      dialogSystem.play('zone3_puzzle_done');
    });

    this.time.delayedCall(1000, () => {
      dialogSystem.play('zone3_intro');
    });
  }

  update(time: number, delta: number): void {
    super.update(time, delta);
    if (this.isGameplayBlocked()) return;

    if (this.puzzle.checkPattern(['ornament_a', 'ornament_b', 'ornament_c']) && !this.puzzleSolved) {
      this.puzzle.tryComplete(['ornament_a', 'ornament_b', 'ornament_c']);
    }
  }

  protected checkGateProximity(): void {
    if (this.puzzleSolved && this.player.x > this.levelData.width - 80 && !this.zoneComplete) {
      this.completeZone();
      gameManager.corruption.setPhase(3, 'enter_zone_4_prep');
      dialogSystem.play('zone3_complete');
    }
  }
}

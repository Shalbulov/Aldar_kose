import { BaseZoneScene } from './BaseZoneScene';
import { dialogSystem } from '../ui/DialogSystem';
import type { LevelData } from '../core/types';
import zone1 from '../data/levels/zone1.json';

export class Zone1_Threshold extends BaseZoneScene {
  private tutorialDone = false;

  constructor() {
    super('Zone1_Threshold');
    this.zoneNumber = 1;
  }

  getLevelData(): LevelData {
    return zone1 as LevelData;
  }

  protected onZoneStart(): void {
    if (!this.tutorialDone) {
      this.time.delayedCall(1000, () => {
        dialogSystem.play('zone1_intro');
      });
      this.time.delayedCall(4000, () => {
        dialogSystem.play('zone1_voice_first');
      });
      this.tutorialDone = true;
    }
  }

  protected checkGateProximity(): void {
    if (this.player.x > this.levelData.width - 80 && !this.zoneComplete) {
      this.completeZone();
      dialogSystem.play('zone1_complete');
    }
  }
}

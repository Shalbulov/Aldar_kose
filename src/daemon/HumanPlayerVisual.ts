import Phaser from 'phaser';

/** Составной спрайт человека как в player_human.tscn (ноги + тело + голова). */
export class HumanPlayerVisual extends Phaser.GameObjects.Container {
  private legs: Phaser.GameObjects.Sprite;
  private body: Phaser.GameObjects.Sprite;
  private head: Phaser.GameObjects.Sprite;
  private running = false;

  constructor(scene: Phaser.Scene, x: number, y: number, depth = 10) {
    super(scene, x, y);

    const originY = 0.78;
    this.legs = scene.add.sprite(0, 0, 'player_sheet', 24);
    this.legs.setOrigin(0.5, originY);

    this.body = scene.add.sprite(0, 0, 'player_sheet', 0);
    this.body.setOrigin(0.5, originY);

    this.head = scene.add.sprite(0, -2, 'player_sheet', 4);
    this.head.setOrigin(0.5, originY);

    this.add([this.legs, this.body, this.head]);
    this.setDepth(depth);
    this.setScale(1);
    this.playIdle();
  }

  playIdle(): void {
    this.running = false;
    this.legs.setFrame(24);
    if (this.scene.anims.exists('human_body_idle')) {
      this.body.play('human_body_idle');
    }
    this.head.setFrame(4);
    this.head.setPosition(0, -2);
  }

  playRun(): void {
    if (this.running) return;
    this.running = true;
    if (this.scene.anims.exists('human_legs_run')) {
      this.legs.play('human_legs_run');
    }
    if (this.scene.anims.exists('human_body_run')) {
      this.body.play('human_body_run');
    }
    this.head.setFrame(4);
    this.head.setPosition(1, -2);
  }

  playAttack(facingRight: boolean): void {
    const key = facingRight ? 'player_attack_r' : 'player_attack_l';
    this.body.play(key);
    this.legs.setFrame(24);
    this.head.setFrame(4);
    this.head.setPosition(facingRight ? 1 : -1, -2);
  }

  playPick(): void {
    this.body.play('player_pick');
    this.legs.setFrame(24);
  }

  setFacingRight(right: boolean): void {
    const dir = right ? 1 : -1;
    this.legs.setFlipX(!right);
    this.body.setFlipX(!right);
    this.head.setFlipX(!right);
    this.head.x = right ? 1 : -1;
  }

  applyLightPipeline(): void {
    this.legs.setPipeline('Light2D');
    this.body.setPipeline('Light2D');
    this.head.setPipeline('Light2D');
  }

  clearLightPipeline(): void {
    this.legs.resetPipeline();
    this.body.resetPipeline();
    this.head.resetPipeline();
  }
}

import Phaser from 'phaser';

const KNOCKBACK_FORCE = 95;
const KNOCKBACK_MS = 200;

export class DaemonMonster extends Phaser.Physics.Arcade.Sprite {
  protected hp = 30;
  protected speed = 45;
  protected direction = 1;
  protected patrolMin: number;
  protected patrolMax: number;
  protected dead = false;
  private knockedUntil = 0;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    texture: string,
    animPrefix: string,
    hp = 30,
    patrol = 60,
  ) {
    super(scene, x, y, texture, 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.hp = hp;
    this.patrolMin = x - patrol;
    this.patrolMax = x + patrol;
    this.setCollideWorldBounds(false);
    this.setDepth(15);
    this.setScale(0.85);
    this.setPipeline('Light2D');
    this.setSize(24, 20);
    this.setOffset(20, 36);
    this.play(`${animPrefix}_idle`);
  }

  update(playerX: number, playerY: number): void {
    if (this.dead || !this.body) return;
    if (this.scene.time.now < this.knockedUntil) return;

    const body = this.body as Phaser.Physics.Arcade.Body;
    const dist = Phaser.Math.Distance.Between(this.x, this.y, playerX, playerY);

    if (dist < 120) {
      const angle = Phaser.Math.Angle.Between(this.x, this.y, playerX, playerY);
      body.setVelocity(Math.cos(angle) * this.speed, Math.sin(angle) * this.speed);
      this.setFlipX(playerX < this.x);
      const runKey = this.anims.currentAnim?.key?.replace('idle', 'run');
      if (runKey && this.scene.anims.exists(runKey)) this.play(runKey, true);
    } else {
      if (this.x <= this.patrolMin) this.direction = 1;
      if (this.x >= this.patrolMax) this.direction = -1;
      body.setVelocityX(this.speed * this.direction);
      body.setVelocityY(0);
      this.setFlipX(this.direction < 0);
    }
  }

  takeHit(attackerX: number, attackerY: number): void {
    if (this.dead) return;
    this.hp -= 10;
    this.applyKnockback(attackerX, attackerY);
    this.setTint(0xffffff);
    this.scene.time.delayedCall(80, () => {
      if (this.active) this.clearTint();
    });
    if (this.hp <= 0) this.die();
  }

  protected applyKnockback(fromX: number, fromY: number): void {
    if (!this.body) return;
    const body = this.body as Phaser.Physics.Arcade.Body;
    const angle = Phaser.Math.Angle.Between(fromX, fromY, this.x, this.y);
    body.setVelocity(
      Math.cos(angle) * KNOCKBACK_FORCE,
      Math.sin(angle) * KNOCKBACK_FORCE * 0.4,
    );
    this.knockedUntil = this.scene.time.now + KNOCKBACK_MS;
    this.scene.time.delayedCall(KNOCKBACK_MS, () => {
      if (!this.dead && this.active && this.body) body.setVelocity(0, 0);
    });
  }

  die(): void {
    if (this.dead) return;
    this.dead = true;
    this.setVelocity(0, 0);
    this.setTint(0x333333);
    const scene = this.scene;
    scene.time.delayedCall(300, () => {
      if (this.active) this.destroy();
      scene.events.emit('enemy-defeated');
    });
  }

  get isAlive(): boolean {
    return !this.dead && this.active;
  }
}

export class DaemonBoss extends DaemonMonster {
  private hits = 0;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'boss_sheet', 'boss', 50, 40);
    this.setScale(1);
    this.hp = 50;
  }

  override takeHit(attackerX: number, attackerY: number): void {
    if (this.dead) return;
    this.hits++;
    this.applyKnockback(attackerX, attackerY);
    this.setTint(0xff0000);
    this.scene.time.delayedCall(100, () => {
      if (this.active) this.clearTint();
    });
    if (this.hits >= 5) {
      this.die();
    }
  }

  protected override applyKnockback(fromX: number, fromY: number): void {
    if (!this.body) return;
    const body = this.body as Phaser.Physics.Arcade.Body;
    const angle = Phaser.Math.Angle.Between(fromX, fromY, this.x, this.y);
    body.setVelocity(
      Math.cos(angle) * KNOCKBACK_FORCE * 0.55,
      Math.sin(angle) * KNOCKBACK_FORCE * 0.25,
    );
    this.knockedUntil = this.scene.time.now + KNOCKBACK_MS;
    this.scene.time.delayedCall(KNOCKBACK_MS, () => {
      if (!this.dead && this.active && this.body) body.setVelocity(0, 0);
    });
  }
}

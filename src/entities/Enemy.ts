import Phaser from 'phaser';
import { Player } from './Player';

export class Enemy extends Phaser.Physics.Arcade.Sprite {
  protected hp: number;
  protected damage: number;
  protected patrolMin: number;
  protected patrolMax: number;
  protected patrolMinY: number;
  protected patrolMaxY: number;
  protected speed: number;
  protected direction = 1;
  protected isStunned = false;
  protected moveAxis: 'x' | 'y' = 'x';

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    texture: string,
    animPrefix: string,
    hp = 30,
    damage = 15,
    patrolRange = 80,
  ) {
    super(scene, x, y, texture);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.hp = hp;
    this.damage = damage;
    this.patrolMin = x - patrolRange;
    this.patrolMax = x + patrolRange;
    this.patrolMinY = y - patrolRange * 0.5;
    this.patrolMaxY = y + patrolRange * 0.5;
    this.speed = 45;

    this.setCollideWorldBounds(true);
    this.setDepth(5);
    this.setScale(0.85);
    this.setPipeline('Light2D');
    this.play(`${animPrefix}_idle`);

    if (texture === 'monster_2_sheet') {
      this.setSize(30, 14);
      this.setOffset(10, 4);
    } else {
      this.setSize(24, 20);
      this.setOffset(20, 36);
    }
  }

  update(): void {
    if (this.isStunned || !this.body) return;
    const body = this.body as Phaser.Physics.Arcade.Body;

    if (this.moveAxis === 'x') {
      if (this.x <= this.patrolMin) this.direction = 1;
      if (this.x >= this.patrolMax) this.direction = -1;
      body.setVelocityX(this.speed * this.direction);
      body.setVelocityY(0);
    } else {
      if (this.y <= this.patrolMinY) this.direction = 1;
      if (this.y >= this.patrolMaxY) this.direction = -1;
      body.setVelocityY(this.speed * this.direction);
      body.setVelocityX(0);
    }

  this.setFlipX(this.direction < 0);
    if (body.speed > 5 && this.anims.currentAnim?.key?.includes('idle')) {
      const runKey = this.anims.currentAnim.key.replace('idle', 'run');
      if (this.scene.anims.exists(runKey)) this.play(runKey, true);
    }
  }

  takeDamage(amount: number): void {
    this.hp -= amount;
    this.setTint(0xffffff);
    this.scene.time.delayedCall(80, () => this.clearTint());
    if (this.hp <= 0) this.destroy();
  }

  stun(duration: number): void {
    this.isStunned = true;
    this.setVelocity(0, 0);
    this.scene.time.delayedCall(duration, () => {
      this.isStunned = false;
    });
  }

  onPlayerCollision(player: Player): void {
    player.takeDamage(this.damage);
    this.stun(400);
  }
}

export class Albasty extends Enemy {
  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'monster_1_sheet', 'monster_1', 20, 20, 100);
    this.speed = 65;
  }

  update(): void {
    super.update();
    if (Math.random() < 0.008) {
      this.moveAxis = this.moveAxis === 'x' ? 'y' : 'x';
      this.speed = 90;
      this.scene.time.delayedCall(500, () => { this.speed = 65; });
    }
  }
}

export class Jeztyrnak extends Enemy {
  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'monster_3_sheet', 'monster_1', 60, 25, 70);
    this.speed = 35;
    this.setScale(1);
  }
}

export class LostSoul extends Phaser.Physics.Arcade.Sprite {
  private interacted = false;
  private loreId: string;

  constructor(scene: Phaser.Scene, x: number, y: number, loreId: string) {
    super(scene, x, y, 'monster_2_sheet', 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.loreId = loreId;
    this.setAlpha(0.65);
    this.setDepth(4);
    this.setTint(0x88aacc);
    this.setScale(0.9);
    (this.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
  }

  canInteract(): boolean { return !this.interacted; }
  interact(): string {
    this.interacted = true;
    this.setAlpha(0.25);
    return this.loreId;
  }
}

export class MystanKempir extends Phaser.Physics.Arcade.Sprite {
  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'man_sheet', 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(4);
    this.setScale(0.85);
    this.play('man_idle');
    (this.body as Phaser.Physics.Arcade.Body).setImmovable(true);
  }
}

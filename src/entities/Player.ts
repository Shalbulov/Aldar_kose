import Phaser from 'phaser';
import { gameManager } from '../core/GameManager';
import { EventBus, Events } from '../core/EventBus';
import { MAX_VEL, ACCEL } from '../assets/daemonConfig';
import { SoundManager } from '../audio/SoundManager';

export class Player extends Phaser.Physics.Arcade.Sprite {
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keyW!: Phaser.Input.Keyboard.Key;
  private keyA!: Phaser.Input.Keyboard.Key;
  private keyS!: Phaser.Input.Keyboard.Key;
  private keyD!: Phaser.Input.Keyboard.Key;
  private keyE!: Phaser.Input.Keyboard.Key;
  private velX = 0;
  private velY = 0;
  private isDead = false;
  private facingRight = true;
  private footstepTimer = 0;
  private isDashing = false;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'player_sheet', 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setCollideWorldBounds(true);
    this.setSize(20, 16);
    this.setOffset(22, 40);
    this.setDepth(10);
    this.setScale(0.85);
    this.setPipeline('Light2D');
    this.play('player_idle');

    const stats = gameManager.save.player_stats;
    this.setData('hp', stats.hp);
    this.setData('maxHp', stats.maxHp);

    if (scene.input.keyboard) {
      this.cursors = scene.input.keyboard.createCursorKeys();
      this.keyW = scene.input.keyboard.addKey('W');
      this.keyA = scene.input.keyboard.addKey('A');
      this.keyS = scene.input.keyboard.addKey('S');
      this.keyD = scene.input.keyboard.addKey('D');
      this.keyE = scene.input.keyboard.addKey('E');
    }
  }

  update(_time: number, delta: number): void {
    if (this.isDead || !this.body || this.isDashing) return;

    const dt = delta / 1000;
    const body = this.body as Phaser.Physics.Arcade.Body;
    let moving = false;

    if (this.keyA.isDown || this.cursors.left.isDown) {
      this.velX = Phaser.Math.Linear(this.velX, -MAX_VEL.x, ACCEL.x * dt);
      moving = true;
      this.facingRight = false;
    } else if (this.keyD.isDown || this.cursors.right.isDown) {
      this.velX = Phaser.Math.Linear(this.velX, MAX_VEL.x, ACCEL.x * dt);
      moving = true;
      this.facingRight = true;
    } else {
      this.velX = Phaser.Math.Linear(this.velX, 0, 5 * ACCEL.x * dt);
      if (Math.abs(this.velX) < 2) this.velX = 0;
    }

    if (this.keyW.isDown || this.cursors.up.isDown) {
      this.velY = Phaser.Math.Linear(this.velY, -MAX_VEL.y, ACCEL.y * dt);
      moving = true;
    } else if (this.keyS.isDown || this.cursors.down.isDown) {
      this.velY = Phaser.Math.Linear(this.velY, MAX_VEL.y, ACCEL.y * dt);
      moving = true;
    } else {
      this.velY = Phaser.Math.Linear(this.velY, 0, 5 * ACCEL.y * dt);
      if (Math.abs(this.velY) < 2) this.velY = 0;
    }

    body.setVelocity(this.velX, this.velY);
    this.setFlipX(!this.facingRight);

    if (moving && this.anims.currentAnim?.key !== 'player_run') {
      this.play('player_run', true);
      this.footstepTimer += delta;
      if (this.footstepTimer > 350) {
        SoundManager.play('sfx_footstep');
        this.footstepTimer = 0;
      }
    } else if (!moving && this.anims.currentAnim?.key !== 'player_idle') {
      this.play('player_idle', true);
    }
  }

  dash(): void {
    const stats = gameManager.save.player_stats;
    if (!stats.hasDash || this.isDashing) return;
    this.isDashing = true;
    const dirX = this.facingRight ? 1 : -1;
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setVelocity(dirX * 180, 0);
    this.setAlpha(0.6);
    this.scene.time.delayedCall(180, () => {
      this.isDashing = false;
      this.setAlpha(1);
      body.setVelocity(0, 0);
    });
  }

  attack(): void {
    if (this.anims.isPlaying && this.anims.currentAnim?.key === 'player_pick') return;
    this.play('player_pick');
  }

  takeDamage(amount: number): void {
    if (this.isDashing) return;
    const hp = (this.getData('hp') as number) - amount;
    this.setData('hp', Math.max(0, hp));
    gameManager.save.player_stats.hp = Math.max(0, hp);
    EventBus.emit(Events.HP_CHANGED, { current: hp, max: this.getData('maxHp') });
    this.setTint(0xff6666);
    this.scene.time.delayedCall(150, () => this.clearTint());
    if (hp <= 0) this.die();
  }

  heal(amount: number): void {
    const maxHp = this.getData('maxHp') as number;
    const hp = Math.min(maxHp, (this.getData('hp') as number) + amount);
    this.setData('hp', hp);
    gameManager.save.player_stats.hp = hp;
    EventBus.emit(Events.HP_CHANGED, { current: hp, max: maxHp });
  }

  die(): void {
    this.isDead = true;
    this.setVelocity(0, 0);
    this.setTint(0x333333);
    EventBus.emit(Events.PLAYER_DEATH);
  }

  respawn(x: number, y: number): void {
    this.isDead = false;
    this.setPosition(x, y);
    this.clearTint();
    this.setAlpha(1);
    const maxHp = this.getData('maxHp') as number;
    const hp = Math.floor(maxHp * 0.5);
    this.setData('hp', hp);
    gameManager.save.player_stats.hp = hp;
    EventBus.emit(Events.HP_CHANGED, { current: hp, max: maxHp });
    this.play('player_idle');
  }

  isKeyEJustDown(): boolean {
    return Phaser.Input.Keyboard.JustDown(this.keyE);
  }
}

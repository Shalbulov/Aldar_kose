import Phaser from 'phaser';
import { MAX_VEL, ACCEL, PLAYER_MAX_HP } from './daemonConfig';
import { daemonSound } from './DaemonSound';
import { AldarPlayerVisual } from './AldarPlayerVisual';

/** Игрок с физикой + визуал Алдар. */
export class DaemonPlayer extends Phaser.Physics.Arcade.Sprite {
  readonly visual: AldarPlayerVisual;
  private velX = 0;
  private velY = 0;
  private facingRight = true;
  private canAct = true;
  private attacking = false;
  private locomotion: 'idle' | 'run' = 'idle';
  private movementPaused = false;
  private inputEnabled = true;
  private hp = PLAYER_MAX_HP;
  private isDead = false;
  private attackHitbox!: Phaser.GameObjects.Zone;
  private keyW!: Phaser.Input.Keyboard.Key;
  private keyA!: Phaser.Input.Keyboard.Key;
  private keyS!: Phaser.Input.Keyboard.Key;
  private keyD!: Phaser.Input.Keyboard.Key;
  private keyJ!: Phaser.Input.Keyboard.Key;
  private keySpace!: Phaser.Input.Keyboard.Key;
  private keyPick!: Phaser.Input.Keyboard.Key;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'player_sheet', 0);
    this.setVisible(false);

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.visual = new AldarPlayerVisual(scene, x, y, 30);
    this.visual.setDepth(30);
    this.syncVisual();

    this.setCollideWorldBounds(true);
    this.setSize(22, 18);
    this.setOffset(21, 46);

    this.attackHitbox = scene.add.zone(x, y, 40, 28);
    scene.physics.add.existing(this.attackHitbox);
    (this.attackHitbox.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);

    if (scene.input.keyboard) {
      scene.input.keyboard.addCapture(['SPACE']);
      this.cursors = scene.input.keyboard.createCursorKeys();
      this.keyW = scene.input.keyboard.addKey('W');
      this.keyA = scene.input.keyboard.addKey('A');
      this.keyS = scene.input.keyboard.addKey('S');
      this.keyD = scene.input.keyboard.addKey('D');
      this.keyJ = scene.input.keyboard.addKey('J');
      this.keySpace = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
      this.keyPick = scene.input.keyboard.addKey('K');
    }
  }

  get dead(): boolean {
    return this.isDead;
  }

  get currentHp(): number {
    return this.hp;
  }

  setInputEnabled(enabled: boolean): void {
    this.inputEnabled = enabled;
    if (!enabled) {
      this.velX = 0;
      this.velY = 0;
      this.setVelocity(0, 0);
    }
  }

  setCutscene(v: boolean): void {
    this.movementPaused = v;
    if (v) {
      this.velX = 0;
      this.velY = 0;
      this.setVelocity(0, 0);
    }
  }

  syncVisual(): void {
    if (!this.visual.active) return;
    this.visual.setPosition(this.x, this.y);
    this.visual.setVisible(true);
    this.visual.setAlpha(1);
  }

  arrive(): void {
    this.movementPaused = true;
    this.visual.setAlpha(1);
    this.syncVisual();
    this.scene.time.delayedCall(400, () => {
      this.movementPaused = false;
      daemonSound.play('sfx_teleport_in');
      this.scene.events.emit('player-arrived');
    });
  }

  /** −1 HP. true = игрок погиб (HP ≤ 0). */
  takeDamage(): boolean {
    if (this.isDead) return true;

    this.hp -= 1;
    this.visual.flashDamage();
    this.scene.events.emit('player-hp-changed', this.hp, PLAYER_MAX_HP);

    if (this.hp <= 0) {
      this.hp = 0;
      this.isDead = true;
      this.setVelocity(0, 0);
      this.velX = 0;
      this.velY = 0;
      this.visual.showDead();
      this.scene.events.emit('player-hp-changed', 0, PLAYER_MAX_HP);
      return true;
    }
    return false;
  }

  resetToSpawn(x: number, y: number): void {
    this.hp = PLAYER_MAX_HP;
    this.isDead = false;
    this.canAct = true;
    this.attacking = false;
    this.locomotion = 'idle';
    this.movementPaused = false;
    this.inputEnabled = true;
    this.velX = 0;
    this.velY = 0;
    this.setPosition(x, y);
    this.setVelocity(0, 0);
    this.visual.setPosition(x, y);
    this.visual.setAlpha(1);
    this.visual.setVisible(true);
    this.visual.clearTint();
    this.visual.playIdle();
    this.syncVisual();
    this.scene.events.emit('player-hp-changed', this.hp, PLAYER_MAX_HP);
  }

  update(_time: number, delta: number): void {
    this.syncVisual();
    if (!this.body || this.isDead) return;
    if (this.movementPaused || !this.inputEnabled) return;

    const dt = delta / 1000;
    const body = this.body as Phaser.Physics.Arcade.Body;
    let moving = false;

    if (!this.attacking) {
      if (this.keyA.isDown || this.cursors.left.isDown) {
        this.velX = Phaser.Math.Linear(this.velX, -MAX_VEL.x, ACCEL.x * dt);
        this.facingRight = false;
        moving = true;
      } else if (this.keyD.isDown || this.cursors.right.isDown) {
        this.velX = Phaser.Math.Linear(this.velX, MAX_VEL.x, ACCEL.x * dt);
        this.facingRight = true;
        moving = true;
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
    } else {
      this.velX = Phaser.Math.Linear(this.velX, 0, 8 * ACCEL.x * dt);
      this.velY = Phaser.Math.Linear(this.velY, 0, 8 * ACCEL.y * dt);
    }

    body.setVelocity(this.velX, this.velY);
    this.visual.setFacingRight(this.facingRight);

    const wantsAttack =
      this.canAct
      && (Phaser.Input.Keyboard.JustDown(this.keySpace) || Phaser.Input.Keyboard.JustDown(this.keyJ));
    if (wantsAttack) this.attack();

    if (this.canAct && !this.attacking && Phaser.Input.Keyboard.JustDown(this.keyPick)) {
      this.emit('pick');
    }

    if (moving && this.canAct && !this.attacking) {
      if (this.locomotion !== 'run') {
        this.locomotion = 'run';
        this.visual.playRun();
      }
    } else if (!moving && this.canAct && !this.attacking) {
      if (this.locomotion !== 'idle') {
        this.locomotion = 'idle';
        this.visual.playIdle();
      }
    }

    this.updateAttackHitbox();
  }

  private updateAttackHitbox(): void {
    const dir = this.facingRight ? 1 : -1;
    this.attackHitbox.setPosition(this.x + dir * 22, this.y - 4);
  }

  attack(): void {
    if (!this.canAct || this.attacking || this.isDead) return;
    this.canAct = false;
    this.attacking = true;
    this.updateAttackHitbox();

    this.locomotion = 'idle';
    this.visual.playAttack(this.facingRight, () => {
      this.attacking = false;
      if (!this.isDead) this.canAct = true;
    });

    daemonSound.play('sfx_sword');
    this.scene.time.delayedCall(150, () => {
      if (this.active) this.emit('attack', this.attackHitbox);
    });
  }

  pickAnim(): void {
    if (this.isDead) return;
    this.canAct = false;
    this.visual.playPick();
    this.scene.time.delayedCall(400, () => {
      if (!this.isDead) this.canAct = true;
      this.visual.playIdle();
    });
  }

  getAttackZone(): Phaser.GameObjects.Zone {
    return this.attackHitbox;
  }

  destroy(fromScene?: boolean): void {
    this.visual?.destroy(fromScene);
    super.destroy(fromScene);
  }
}

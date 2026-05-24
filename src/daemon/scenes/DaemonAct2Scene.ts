import Phaser from 'phaser';
import { daemonGame, saveDaemonGame } from '../DaemonGame';
import { daemonSound } from '../DaemonSound';
import { buildAct2Tilemap, getAct2Entities, sceneToType } from '../TilemapBuilder';
import { DaemonPlayer } from '../DaemonPlayer';
import { DaemonMonster, DaemonBoss } from '../DaemonEnemy';
import { RainSystem } from '../RainSystem';
import { TorchLight } from '../TorchLight';
import { daemonHUD } from '../DaemonHUD';
import { daemonSignUI } from '../DaemonSignUI';
import { Act2SignPost } from '../Act2SignPost';
import { ACT2_WAYPOINT_SIGNS } from '../act2Signs';
import {
  Act,
  MONSTER_DAMAGE_COOLDOWN_MS,
  PLAYER_HIT_RADIUS,
  PLAYER_MAX_HP,
} from '../daemonConfig';
import type { MonsterSpawnConfig } from '../monsterSpawns';

export class DaemonAct2Scene extends Phaser.Scene {
  private player!: DaemonPlayer;
  private monsters: DaemonMonster[] = [];
  private monsterSpawns: MonsterSpawnConfig[] = [];
  private signs: Act2SignPost[] = [];
  private interactables: Phaser.GameObjects.GameObject[] = [];
  private rain!: RainSystem;
  private torch!: TorchLight;
  private wallLayer!: Phaser.Tilemaps.TilemapLayer;
  private initialSpawn = { x: 168, y: 94 };
  private totalMonsters = 0;
  private victoryShown = false;
  private playerHitCooldown = false;
  private damageEnabled = false;
  private monsterGroup!: Phaser.Physics.Arcade.Group;
  private keyE!: Phaser.Input.Keyboard.Key;

  constructor() {
    super('DaemonAct2');
  }

  create(): void {
    daemonGame.curAct = Act.GRAVEYARD;
    this.cameras.main.setBackgroundColor('#1a1a22');
    daemonSignUI.init();

    this.initialSpawn = { ...daemonGame.playerSpawn };
    const level = buildAct2Tilemap(this, this.initialSpawn.x, this.initialSpawn.y);
    this.wallLayer = level.wallLayer;
    this.physics.world.setBounds(0, 0, level.width, level.height);

    this.player = new DaemonPlayer(this, this.initialSpawn.x, this.initialSpawn.y);
    this.player.arrive();

    this.physics.add.collider(this.player, this.wallLayer);

    this.torch = new TorchLight(this);
    this.rain = new RainSystem(this);

    if (this.input.keyboard) {
      this.input.keyboard.addCapture(['E']);
      this.keyE = this.input.keyboard.addKey('E');
    }

    this.collectMonsterSpawns();
    this.spawnMonsters();
    this.spawnInteractables();
    this.spawnSigns();
    this.totalMonsters = this.monsters.length;
    this.setupCombat();

    this.cameras.main.setBounds(0, 0, level.width, level.height);
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
    this.cameras.main.setRoundPixels(true);

    daemonHUD.init();
    daemonHUD.setScore(daemonGame.score);
    daemonHUD.setKey(daemonGame.hasKey);
    daemonHUD.setHp(PLAYER_MAX_HP, PLAYER_MAX_HP);
    daemonHUD.showHint('WASD ходьба | Пробел/J удар | K взять | E табличка');

    daemonSound.stopAll();
    daemonSound.playMusic('mus_gameplay');
    daemonSound.playAmbient('amb_rain');

    this.events.on('enemy-defeated', () => this.checkVictory());
    this.events.on('player-hp-changed', (hp: number, max: number) => {
      daemonHUD.setHp(hp, max);
    });
    this.time.delayedCall(500, () => {
      this.damageEnabled = true;
    });
    this.events.once('player-arrived', () => {
      this.damageEnabled = true;
    });

    saveDaemonGame();
  }

  private collectMonsterSpawns(): void {
    const counts = { monster_1: 0, monster_2: 0, monster_3: 0 };
    this.monsterSpawns = [];

    getAct2Entities().forEach((ent) => {
      const type = sceneToType(ent.scene);
      if (type === 'monster_1' && counts.monster_1 < 12) {
        this.monsterSpawns.push({ x: ent.x, y: ent.y, kind: 'monster_1' });
        counts.monster_1 += 1;
      } else if (type === 'monster_2' && counts.monster_2 < 6) {
        this.monsterSpawns.push({ x: ent.x, y: ent.y, kind: 'monster_2' });
        counts.monster_2 += 1;
      } else if (type === 'monster_3' && counts.monster_3 < 8) {
        this.monsterSpawns.push({ x: ent.x, y: ent.y, kind: 'monster_3' });
        counts.monster_3 += 1;
      } else if (type === 'boss') {
        this.monsterSpawns.push({ x: ent.x, y: ent.y, kind: 'boss' });
      }
    });
  }

  private spawnMonsters(): void {
    this.monsters.forEach((m) => m.destroy());
    this.monsters = [];
    if (this.monsterGroup) {
      this.monsterGroup.clear(true, true);
    } else {
      this.monsterGroup = this.physics.add.group();
    }

    this.monsterSpawns.forEach((cfg) => {
      switch (cfg.kind) {
        case 'monster_1': {
          const m = new DaemonMonster(this, cfg.x, cfg.y, 'monster_1_sheet', 'monster_1');
          this.monsters.push(m);
          this.monsterGroup.add(m);
          break;
        }
        case 'monster_2': {
          const m = new DaemonMonster(this, cfg.x, cfg.y, 'monster_2_sheet', 'monster_2', 25);
          this.monsters.push(m);
          this.monsterGroup.add(m);
          break;
        }
        case 'monster_3': {
          const m = new DaemonMonster(this, cfg.x, cfg.y, 'monster_3_sheet', 'monster_3', 35);
          this.monsters.push(m);
          this.monsterGroup.add(m);
          break;
        }
        case 'boss': {
          const m = new DaemonBoss(this, cfg.x, cfg.y);
          this.monsters.push(m);
          this.monsterGroup.add(m);
          break;
        }
        default:
          break;
      }
    });

    this.monsters.forEach((m) => this.physics.add.collider(m, this.wallLayer));
  }

  private spawnInteractables(): void {
    getAct2Entities().forEach((ent) => {
      const type = sceneToType(ent.scene);
      if (type === 'unknown' || ent.name === 'player' || ent.name === 'rain') return;
      if (['monster_1', 'monster_2', 'monster_3', 'boss'].includes(type)) return;

      switch (type) {
        case 'fire':
        case 'fire_small': {
          const fire = this.add.sprite(ent.x, ent.y, 'fire_sheet', 0);
          fire.play('fire_anim');
          fire.setScale(0.55);
          fire.setDepth(12);
          fire.setPipeline('Light2D');
          fire.setData('type', 'fire');
          this.torch.addFireLight(ent.x, ent.y - 10);
          this.interactables.push(fire);
          break;
        }
        case 'box_key': {
          const box = this.add.sprite(ent.x, ent.y, 'box_sheet', 0);
          box.setScale(0.75);
          box.setDepth(12);
          box.setPipeline('Light2D');
          box.setData('type', 'box_key');
          this.interactables.push(box);
          break;
        }
        case 'box_coin': {
          const coin = this.add.sprite(ent.x, ent.y, 'box_coin_sheet', 0);
          coin.setScale(0.65);
          coin.setDepth(12);
          coin.setPipeline('Light2D');
          coin.setData('type', 'box_coin');
          this.interactables.push(coin);
          break;
        }
        case 'gate': {
          const gate = this.add.sprite(ent.x, ent.y, 'gate_sheet', 0);
          gate.setScale(0.65);
          gate.setDepth(12);
          gate.setPipeline('Light2D');
          gate.setData('type', 'gate');
          this.interactables.push(gate);
          break;
        }
        case 'switch': {
          const sw = this.add.sprite(ent.x, ent.y, 'switch_sheet', 0);
          sw.setScale(1);
          sw.setDepth(12);
          sw.setPipeline('Light2D');
          sw.setData('type', 'switch');
          this.interactables.push(sw);
          break;
        }
        case 'bridge': {
          const bridge = this.add.image(ent.x, ent.y, 'bridge_img');
          bridge.setDepth(-5);
          bridge.setPipeline('Light2D');
          break;
        }
        default:
          break;
      }
    });
  }

  private spawnSigns(): void {
    this.signs = ACT2_WAYPOINT_SIGNS.map((cfg) => new Act2SignPost(this, cfg));
  }

  private countAliveMonsters(): number {
    return this.monsters.filter((m) => m.isAlive).length;
  }

  private setupCombat(): void {
    this.player.on('attack', (zone: Phaser.GameObjects.Zone) => {
      if (this.player.dead) return;
      const ax = this.player.x;
      const ay = this.player.y;
      this.monsters.forEach((m) => {
        if (!m.isAlive) return;
        if (Phaser.Geom.Intersects.RectangleToRectangle(zone.getBounds(), m.getBounds())) {
          m.takeHit(ax, ay);
        }
      });
      this.interactables.forEach((obj) => {
        const spr = obj as Phaser.GameObjects.Sprite;
        if (!spr.active) return;
        if (Phaser.Geom.Intersects.RectangleToRectangle(zone.getBounds(), spr.getBounds())) {
          if (spr.getData('type') === 'box_key') {
            spr.destroy();
            daemonSound.play('sfx_box');
          }
        }
      });
    });

    this.player.on('pick', () => this.tryPick());
  }

  /** Урон при контакте с врагом (проверка дистанции каждый кадр). */
  private checkMonsterContactDamage(): void {
    if (!this.damageEnabled) return;
    if (this.player.dead || this.playerHitCooldown || daemonSignUI.isModalOpen()) return;

    const px = this.player.x;
    const py = this.player.y;
    const touching = this.monsters.some((m) => {
      if (!m.isAlive) return false;
      return Phaser.Math.Distance.Between(px, py, m.x, m.y) <= PLAYER_HIT_RADIUS;
    });
    if (!touching) return;

    this.playerHitCooldown = true;
    this.time.delayedCall(MONSTER_DAMAGE_COOLDOWN_MS, () => {
      this.playerHitCooldown = false;
    });

    const died = this.player.takeDamage();
    if (died) this.onPlayerDead();
  }

  private onPlayerDead(): void {
    this.player.setInputEnabled(false);
    daemonSignUI.showDeath(() => this.retryAfterDeath());
  }

  private retryAfterDeath(): void {
    this.playerHitCooldown = false;
    this.damageEnabled = true;
    this.player.resetToSpawn(this.initialSpawn.x, this.initialSpawn.y);
    this.spawnMonsters();
    daemonSignUI.showInteractPrompt(false);
    this.player.setInputEnabled(true);
  }

  private updateSignInteraction(): void {
    if (this.player.dead || daemonSignUI.isModalOpen()) {
      this.player.setInputEnabled(false);
      return;
    }

    this.player.setInputEnabled(true);

    let nearest: Act2SignPost | null = null;
    let minDist = Infinity;
    this.signs.forEach((sign) => {
      if (!sign.active) return;
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, sign.config.x, sign.config.y);
      if (sign.isPlayerNear(this.player.x, this.player.y) && d < minDist) {
        minDist = d;
        nearest = sign;
      }
    });

    daemonSignUI.showInteractPrompt(nearest !== null);

    if (nearest && this.keyE && Phaser.Input.Keyboard.JustDown(this.keyE)) {
      this.openSignPanel(nearest);
    }
  }

  private openSignPanel(sign: Act2SignPost): void {
    const alive = this.countAliveMonsters();
    daemonSignUI.showSignInfo({
      direction: sign.config.direction,
      alive,
      total: this.totalMonsters,
    });
    this.player.setInputEnabled(false);
  }

  private checkVictory(): void {
    if (this.victoryShown || this.player.dead) return;
    if (this.countAliveMonsters() > 0) return;

    this.victoryShown = true;
    daemonSignUI.showVictory(() => {
      this.time.delayedCall(400, () => this.scene.start('DaemonAct3'));
    });
  }

  private tryPick(): void {
    if (daemonSignUI.isModalOpen() || this.player.dead) return;

    let nearest: Phaser.GameObjects.Sprite | null = null;
    let minDist = 40;
    this.interactables.forEach((obj) => {
      const spr = obj as Phaser.GameObjects.Sprite;
      if (!spr.active) return;
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, spr.x, spr.y);
      if (d < minDist) {
        minDist = d;
        nearest = spr;
      }
    });
    if (!nearest) return;

    this.player.pickAnim();
    const type = nearest.getData('type') as string;
    if (type === 'box_coin') {
      nearest.destroy();
      daemonGame.score += 10;
      daemonHUD.setScore(daemonGame.score);
      daemonSound.play('sfx_coin');
    } else if (type === 'box_key') {
      nearest.destroy();
      daemonGame.hasKey = true;
      daemonHUD.setKey(true);
      daemonSound.play('sfx_box');
    } else if (type === 'switch') {
      nearest.setFrame(5);
      daemonSound.play('sfx_lever');
    } else if (type === 'gate' && daemonGame.hasKey) {
      nearest.setFrame(10);
      daemonSound.play('sfx_lever');
    } else if (type === 'fire') {
      this.initialSpawn = { x: nearest.x, y: nearest.y };
      daemonGame.playerSpawn = { ...this.initialSpawn };
      saveDaemonGame();
    }
  }

  update(_time: number, delta: number): void {
    if (daemonSignUI.isSignOpen() && this.keyE && Phaser.Input.Keyboard.JustDown(this.keyE)) {
      daemonSignUI.hideSign();
    }

    this.updateSignInteraction();
    this.player.syncVisual();
    this.player.update(_time, delta);
    this.checkMonsterContactDamage();

    if (!this.player.dead) {
      this.monsters.forEach((m) => {
        if (m.isAlive) m.update(this.player.x, this.player.y);
      });
    }

    this.rain.update(this.player.x, this.player.y);
  }

  shutdown(): void {
    daemonSignUI.hideSign();
    daemonSignUI.hideDeath();
    daemonSignUI.showInteractPrompt(false);
    this.rain?.destroy();
    this.torch?.destroy();
    this.signs.forEach((s) => s.destroy());
  }
}

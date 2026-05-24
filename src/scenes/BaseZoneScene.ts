import Phaser from 'phaser';
import { Player } from '../entities/Player';
import { Albasty, Jeztyrnak, LostSoul, MystanKempir } from '../entities/Enemy';
import { CombatSystem } from '../mechanics/CombatSystem';
import { PuzzleEngine } from '../mechanics/PuzzleEngine';
import { gameManager } from '../core/GameManager';
import { EventBus, Events } from '../core/EventBus';
import { dialogSystem } from '../ui/DialogSystem';
import { hud } from '../ui/HUD';
import { parasiteHUD } from '../ui/ParasiteHUD';
import { buildDaemonLevel, type RainSystem, type TorchLight } from '../assets/DaemonLevelBuilder';
import { DaemonCamera } from '../mechanics/DaemonCamera';
import { SoundManager } from '../audio/SoundManager';
import type { LevelData, ItemState } from '../core/types';
import itemsData from '../data/items/items.json';

export abstract class BaseZoneScene extends Phaser.Scene {
  protected player!: Player;
  protected platforms!: Phaser.Physics.Arcade.StaticGroup;
  protected enemies!: Phaser.GameObjects.Group;
  protected interactables: Phaser.GameObjects.GameObject[] = [];
  protected combat!: CombatSystem;
  protected puzzle!: PuzzleEngine;
  protected levelData!: LevelData;
  protected nearestInteractable: Phaser.GameObjects.GameObject | null = null;
  protected respawnPoint = { x: 80, y: 200 };
  protected zoneNumber = 1;
  protected zoneComplete = false;
  protected daemonCamera!: DaemonCamera;
  protected rainSystem?: RainSystem;
  protected torchLight?: TorchLight;
  protected pathY = 240;
  private tabKey!: Phaser.Input.Keyboard.Key;
  private iKey!: Phaser.Input.Keyboard.Key;
  private jKey!: Phaser.Input.Keyboard.Key;
  private fKey!: Phaser.Input.Keyboard.Key;
  public isGamePaused = false;
  private wasPaused = false;
  private worldPausedForDialogue = false;

  private readonly onDialogueStartHandler = (): void => {
    // Handled in update via isGameplayBlocked()
  };

  private readonly onDialogueEndHandler = (): void => {
    // Handled in update via isGameplayBlocked()
  };

  private readonly onPlayerDeathHandler = (): void => {
    this.onPlayerDeath();
  };

  constructor(key: string) {
    super(key);
  }

  abstract getLevelData(): LevelData;

  create(): void {
    document.getElementById('dom-hud')?.classList.remove('hidden');
    this.levelData = this.getLevelData();
    this.pathY = this.levelData.groundY || Math.floor(this.levelData.height * 0.5);
    this.respawnPoint = { x: this.levelData.spawnX, y: this.pathY };

    gameManager.enterZone(this.zoneNumber);
    hud.setZoneLabel(this.levelData.nameKz);
    gameManager.updateDevPanel();

    this.platforms = this.physics.add.staticGroup();
    const levelVisuals = buildDaemonLevel(this, {
      worldWidth: this.levelData.width,
      worldHeight: this.levelData.height,
      pathY: this.pathY,
      bgKey: this.getZoneBackground(),
      enableRain: this.zoneNumber >= 2,
    }, this.platforms);
    this.rainSystem = levelVisuals.rainSystem;
    this.torchLight = levelVisuals.lightHandle;

    this.enemies = this.add.group();
    this.puzzle = new PuzzleEngine(this);

    this.buildLevel();
    this.spawnPlayer();
    this.torchLight?.follow(this.player);
    this.torchLight?.applyPipeline(this.player);
    this.setupInput();
    this.setupCollisions();
    this.combat = new CombatSystem(this, this.player, this.enemies);

    EventBus.on(Events.PLAYER_DEATH, this.onPlayerDeathHandler);
    EventBus.on(Events.DIALOGUE_START, this.onDialogueStartHandler);
    EventBus.on(Events.DIALOGUE_END, this.onDialogueEndHandler);

    const stats = gameManager.save.player_stats;
    EventBus.emit(Events.HP_CHANGED, { current: stats.hp, max: stats.maxHp });

    this.daemonCamera = new DaemonCamera(this);
    this.daemonCamera.setBounds(0, 0, this.levelData.width, this.levelData.height);
    this.daemonCamera.follow(this.player);

    this.physics.world.setBounds(16, this.pathY - 40, this.levelData.width - 32, 80);

    if (this.zoneNumber >= 2) {
      SoundManager.play('ambient_rain');
    } else {
      SoundManager.play('ambient_hell');
    }

    this.onZoneStart();
  }

  protected getZoneBackground(): string {
    const map: Record<number, string> = {
      1: 'bg_hell',
      2: 'bg_grave',
      3: 'bg_platform',
      4: 'bg_hell',
    };
    return map[this.zoneNumber] ?? 'bg_hell';
  }

  protected buildLevel(): void {
    this.levelData.objects.forEach((obj) => {
      switch (obj.type) {
        case 'platform': {
          /* платформы — декоративные препятствия на тропе */
          const w = obj.width ?? 64;
          const h = obj.height ?? 16;
          for (let px = 0; px < w; px += 64) {
            const block = this.add.image(obj.x + px, obj.y, 'path_stone').setDepth(-14);
            block.setPipeline('Light2D');
            const body = this.platforms.create(obj.x + px + 32, obj.y, 'path_stone') as Phaser.Physics.Arcade.Sprite;
            body.setVisible(false);
            body.setDisplaySize(w, h).refreshBody();
          }
          break;
        }
        case 'fire':
          this.createFire(obj.x, obj.y, obj.id ?? 'fire');
          break;
        case 'chest':
          this.createChest(obj.x, obj.y, obj.id ?? 'chest', obj.data?.itemId as string);
          break;
        case 'gate':
          this.createGate(obj.x, obj.y, obj.id ?? 'gate');
          break;
        case 'enemy':
          this.spawnEnemy(obj.x, obj.y, obj.data?.type as string);
          break;
        case 'npc':
          this.spawnNPC(obj.x, obj.y, obj.data?.type as string, obj.id);
          break;
        case 'item':
          this.createCollectible(obj.x, obj.y, obj.data?.itemId as string);
          break;
        case 'puzzle': {
          const sw = this.add.sprite(obj.x, obj.y, 'switch_sheet', 0);
          sw.setData('type', 'puzzle');
          sw.setData('switchId', obj.id ?? 'switch');
          sw.setInteractive({ useHandCursor: true });
          sw.setDepth(2);
          sw.setPipeline('Light2D');
          sw.on('pointerdown', () => {
            this.puzzle.toggleSwitch(obj.id ?? 'switch');
            sw.setFrame(this.puzzle.getSwitch(obj.id ?? 'switch') ? 5 : 0);
          });
          this.puzzle.registerSwitch(obj.id ?? 'switch', false);
          break;
        }
        case 'anchor':
          this.createAnchor(obj.x, obj.y);
          break;
        case 'trap':
          this.createTrap(obj.x, obj.y, obj.width ?? 32, obj.height ?? 16);
          break;
      }
    });
  }

  protected createFire(x: number, y: number, id: string): void {
    const fire = this.add.sprite(x, y, 'fire_sheet', 0);
    fire.play('fire_anim');
    fire.setData('type', 'fire');
    fire.setData('id', id);
    fire.setDepth(3);
    fire.setScale(0.55);
    fire.setPipeline('Light2D');
    this.interactables.push(fire);
  }

  protected createChest(x: number, y: number, id: string, itemId?: string): void {
    const chest = this.add.sprite(x, y, 'box_sheet', 0);
    chest.setData('type', 'chest');
    chest.setData('id', id);
    chest.setData('itemId', itemId);
    chest.setData('opened', false);
    chest.setDepth(3);
    chest.setScale(0.75);
    chest.setPipeline('Light2D');
    this.interactables.push(chest);
  }

  protected createGate(x: number, y: number, id: string): void {
    const gate = this.add.sprite(x, y, 'gate_sheet', 0);
    gate.setData('type', 'gate');
    gate.setData('id', id);
    gate.setData('open', false);
    gate.setDepth(3);
    gate.setScale(0.65);
    gate.setPipeline('Light2D');
    this.interactables.push(gate);
  }

  protected spawnEnemy(x: number, y: number, type?: string): void {
    let enemy;
    switch (type) {
      case 'jeztyrnak':
        enemy = new Jeztyrnak(this, x, y);
        break;
      case 'albasty':
      default:
        enemy = new Albasty(this, x, y);
    }
    this.enemies.add(enemy);
  }

  protected spawnNPC(x: number, y: number, type?: string, id?: string): void {
    if (type === 'mystan') {
      const npc = new MystanKempir(this, x, y);
      npc.setData('type', 'npc');
      npc.setData('npcType', 'mystan');
      this.interactables.push(npc);
    } else if (type === 'lost_soul') {
      const soul = new LostSoul(this, x, y, id ?? 'soul_default');
      soul.setData('type', 'npc');
      soul.setData('npcType', 'lost_soul');
      this.interactables.push(soul);
    }
  }

  protected createCollectible(x: number, y: number, itemId: string): void {
    const key = itemId === 'tumar' ? 'box_coin_sheet' : 'box_sheet';
    const item = this.add.sprite(x, y, key, 0);
    item.setData('type', 'item');
    item.setData('itemId', itemId);
    item.setDepth(3);
    item.setScale(0.65);
    item.setPipeline('Light2D');
    this.tweens.add({ targets: item, y: y - 3, duration: 800, yoyo: true, repeat: -1 });
    this.interactables.push(item);
  }

  protected createAnchor(x: number, y: number): void {
    const anchor = this.add.sprite(x, y, 'switch_sheet', 10);
    anchor.setData('type', 'anchor');
    anchor.setDepth(2);
    anchor.setScale(1.2);
    anchor.setPipeline('Light2D');
    this.tweens.add({ targets: anchor, alpha: 0.5, duration: 1000, yoyo: true, repeat: -1 });
    this.interactables.push(anchor);
  }

  protected createTrap(x: number, y: number, w: number, h: number): void {
    const trap = this.add.rectangle(x, y, w, h, 0xff0000, 0.2);
    trap.setData('type', 'trap');
    this.physics.add.existing(trap);
    (trap.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
    (trap.body as Phaser.Physics.Arcade.Body).setImmovable(true);
    this.interactables.push(trap);
  }

  protected spawnPlayer(): void {
    const stats = gameManager.save.player_stats;
    const y = stats.y || this.pathY;
    this.player = new Player(this, stats.x || this.levelData.spawnX, y);
  }

  protected setupCollisions(): void {
    this.physics.add.collider(this.player, this.platforms);
    this.physics.add.collider(this.enemies, this.platforms);
  }

  protected setupInput(): void {
    if (!this.input.keyboard) return;
    this.tabKey = this.input.keyboard.addKey('TAB');
    this.iKey = this.input.keyboard.addKey('I');
    this.jKey = this.input.keyboard.addKey('J');
    this.fKey = this.input.keyboard.addKey('F');
  }

  isAnyModalOpen(): boolean {
    const dialogOpen = !document.getElementById('modal-overlay')?.classList.contains('hidden');
    const inventoryOpen = !document.getElementById('parasite-inventory')?.classList.contains('hidden');
    const journalOpen = !document.getElementById('parasite-journal')?.classList.contains('hidden');
    return dialogOpen || inventoryOpen || journalOpen;
  }

  private handleToggleInputOnly(): void {
    if (!this.input.keyboard) return;

    if (Phaser.Input.Keyboard.JustDown(this.iKey)) {
      hud.toggleInventory();
    }
    if (Phaser.Input.Keyboard.JustDown(this.jKey)) {
      hud.toggleJournal();
    }
  }

  update(_time: number, delta: number): void {
    this.handleToggleInputOnly();

    const shouldPause = this.isAnyModalOpen();
    this.isGamePaused = shouldPause;

    if (shouldPause) {
      if (!this.wasPaused) {
        this.wasPaused = true;
        this.physics.world.pause();
        this.tweens.pauseAll();
        this.anims.pauseAll();
        this.time.paused = true;

        if (this.player && this.player.body) {
          this.player.setVelocity(0, 0);
          (this.player.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
          this.player.anims?.stop();
        }

        this.enemies.getChildren().forEach((enemy) => {
          const e = enemy as Phaser.Physics.Arcade.Sprite;
          if (e.body) {
            e.setData('savedVelocityX', e.body.velocity.x);
            e.setData('savedVelocityY', e.body.velocity.y);
            e.setVelocity(0, 0);
            (e.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
            e.anims?.stop();
          }
        });
      }
      return;
    } else {
      if (this.wasPaused) {
        this.wasPaused = false;
        this.physics.world.resume();
        this.tweens.resumeAll();
        this.anims.resumeAll();
        this.time.paused = false;

        if (this.player && this.player.body) {
          (this.player.body as Phaser.Physics.Arcade.Body).setAllowGravity(true);
        }

        this.enemies.getChildren().forEach((enemy) => {
          const e = enemy as Phaser.Physics.Arcade.Sprite;
          if (e.body) {
            (e.body as Phaser.Physics.Arcade.Body).setAllowGravity(true);
            const vx = e.getData('savedVelocityX') ?? 0;
            const vy = e.getData('savedVelocityY') ?? 0;
            e.setVelocity(vx, vy);
          }
        });
      }
    }

    this.player.update(_time, delta);
    this.enemies.getChildren().forEach((e) => (e as Albasty).update());

    this.daemonCamera.update();
    this.rainSystem?.update(this.player.x, this.player.y);

    this.checkInteractions();
    this.handleInput();
    this.checkGateProximity();
  }

  private pauseForDialogue(): void {
    if (this.worldPausedForDialogue) return;
    this.worldPausedForDialogue = true;

    this.physics.pause();
    this.tweens.pauseAll();
    this.time.paused = true;

    if (this.player?.body) {
      this.player.setVelocity(0, 0);
    }

    this.enemies.getChildren().forEach((enemy) => {
      const body = (enemy as Phaser.Physics.Arcade.Sprite).body as Phaser.Physics.Arcade.Body | null;
      if (body) {
        body.setVelocity(0, 0);
      }
    });
  }

  private resumeFromDialogue(): void {
    if (!this.worldPausedForDialogue) return;
    this.worldPausedForDialogue = false;

    this.physics.resume();
    this.tweens.resumeAll();
    this.time.paused = false;

    if (this.player?.body) {
      this.player.setVelocity(0, 0);
    }
  }

  protected isGameplayBlocked(): boolean {
    return this.isAnyModalOpen();
  }

  protected handleInput(): void {
    if (Phaser.Input.Keyboard.JustDown(this.tabKey)) {
      gameManager.voice.recordVoiceCall();
      const phrase = gameManager.voice.getPersonalPhrase(this.zoneNumber);
      parasiteHUD.showVoiceDialogue(phrase);
    }
    if (Phaser.Input.Keyboard.JustDown(this.fKey)) {
      this.combat.playerAttack();
      this.player.attack();
    }
    if (this.input.keyboard && Phaser.Input.Keyboard.JustDown(this.input.keyboard.addKey('SHIFT'))) {
      this.player.dash();
    }
    if (this.player.isKeyEJustDown() && this.nearestInteractable) {
      this.handleInteraction(this.nearestInteractable);
    }
  }

  protected checkInteractions(): void {
    let nearest: Phaser.GameObjects.GameObject | null = null;
    let minDist = 50;

    this.interactables.forEach((obj) => {
      if (!obj.active) return;
      const sprite = obj as Phaser.GameObjects.Sprite;
      const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, sprite.x, sprite.y);
      if (dist < minDist) {
        minDist = dist;
        nearest = obj;
      }
    });

    this.nearestInteractable = nearest;
    if (nearest) {
      const spr = nearest as Phaser.GameObjects.Sprite;
      const type = spr.getData('type') as string;
      const labels: Record<string, string> = {
        fire: '[E] Согреться у Ошақ',
        chest: '[E] Открыть сундук',
        gate: '[E] Пройти дальше',
        npc: '[E] Говорить',
        item: '[E] Взять',
        anchor: '[E] Осмотреть символ',
      };
      hud.showInteraction(labels[type] ?? '[E] Взаимодействие');
    } else {
      hud.hideInteraction();
    }
  }

  protected handleInteraction(obj: Phaser.GameObjects.GameObject): void {
    const type = obj.getData('type') as string;

    switch (type) {
      case 'fire':
        this.interactFire(obj);
        break;
      case 'chest':
        this.interactChest(obj);
        break;
      case 'gate':
        this.interactGate(obj);
        break;
      case 'npc':
        this.interactNPC(obj);
        break;
      case 'item':
        this.interactItem(obj);
        break;
      case 'anchor':
        this.interactAnchor();
        break;
    }
  }

  protected interactFire(obj: Phaser.GameObjects.GameObject): void {
    const sprite = obj as Phaser.GameObjects.Sprite;
    this.respawnPoint = { x: sprite.x, y: sprite.y - 20 };
    this.player.heal(30);
    gameManager.persist();
    gameManager.addJournalEntry('Отдых у священного Ошақ. Огонь успокаивает.');
    parasiteHUD.showVoiceDialogue('Хороший выбор. Отдых — это мудрость.');
  }

  protected interactChest(obj: Phaser.GameObjects.GameObject): void {
    if (obj.getData('opened')) return;
    obj.setData('opened', true);
    (obj as Phaser.GameObjects.Sprite).setFrame(10);
    SoundManager.play('sfx_box');

    const itemId = obj.getData('itemId') as string | undefined;
    if (itemId) {
      this.giveItem(itemId);
    }
    gameManager.addJournalEntry('Открыт сундук.');
  }

  protected interactGate(_obj: Phaser.GameObjects.GameObject): void {
    if (this.zoneComplete) {
      this.goToNextZone();
    }
  }

  protected interactNPC(obj: Phaser.GameObjects.GameObject): void {
    const npcType = obj.getData('npcType') as string;
    if (npcType === 'mystan') {
      const dialogId = this.zoneNumber === 4 ? 'zone4_mystan' : `zone${this.zoneNumber}_mystan`;
      dialogSystem.play(dialogId);
    } else if (npcType === 'lost_soul') {
      const soul = obj as LostSoul;
      if (soul.canInteract()) {
        const loreId = soul.interact();
        dialogSystem.play(loreId);
      }
    }
  }

  protected interactItem(obj: Phaser.GameObjects.GameObject): void {
    const itemId = obj.getData('itemId') as string;
    this.giveItem(itemId);
    obj.destroy();
    this.interactables = this.interactables.filter((i) => i !== obj);
  }

  protected interactAnchor(): void {
    parasiteHUD.flashTruth();
    gameManager.addJournalEntry('Сакральный символ — якорь истины. Записи здесь не лгут.');
    gameManager.voice.recordLieCaught();
  }

  protected giveItem(itemId: string): void {
    const itemDef = (itemsData as ItemState[]).find((i) => i.id === itemId);
    if (itemDef && gameManager.addItem({ ...itemDef })) {
      gameManager.addJournalEntry(`Получен предмет: ${itemDef.realName}`);
      if (itemId === 'truth_stone') {
        gameManager.corruption.activateTruthStone();
      }
      if (itemId === 'break_pattern') {
        gameManager.corruption.cleanElement('inventory');
      }
    }
  }

  protected checkGateProximity(): void {
    /* overridden in zones */
  }

  protected onPlayerDeath(): void {
    this.time.delayedCall(1000, () => {
      this.player.respawn(this.respawnPoint.x, this.respawnPoint.y);
      gameManager.addJournalEntry('Алдар очнулся у последнего Ошақ...');
    });
  }

  protected completeZone(): void {
    this.zoneComplete = true;
    gameManager.persist();
    EventBus.emit(Events.ZONE_COMPLETE, this.zoneNumber);
  }

  protected goToNextZone(): void {
    gameManager.save.player_stats.x = this.levelData.spawnX;
    gameManager.save.player_stats.y = this.pathY;
    gameManager.persist();

    const nextZones: Record<number, string> = {
      1: 'Zone2_Corridors',
      2: 'Zone3_Pattern',
      3: 'Zone4_Throne',
      4: 'EndingScene',
    };
    const next = nextZones[this.zoneNumber];
    if (next) {
      this.scene.start(next);
    }
  }

  protected onZoneStart(): void {
    /* overridden */
  }

  shutdown(): void {
    EventBus.off(Events.PLAYER_DEATH, this.onPlayerDeathHandler);
    EventBus.off(Events.DIALOGUE_START, this.onDialogueStartHandler);
    EventBus.off(Events.DIALOGUE_END, this.onDialogueEndHandler);
    this.rainSystem?.destroy();
    this.torchLight?.destroy();
    if (this.worldPausedForDialogue) {
      this.resumeFromDialogue();
    }
  }
}

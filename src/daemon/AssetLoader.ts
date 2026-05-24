import Phaser from 'phaser';
import { ASSET_BASE, FRAME, PLAYER_FRAMES } from './daemonConfig';
import { ALDAR_ASSET, ALDAR_FRAMES, aldarFrameKey } from '../aldar/aldarConfig';
import { createAldarTextures } from './AldarPlayerVisual';

export function registerDaemonAssets(scene: Phaser.Scene): void {
  const b = ASSET_BASE;

  scene.load.image('tileset_full', `${b}/tileset.png`);
  scene.load.spritesheet('tiles_sheet', `${b}/tileset.png`, {
    frameWidth: FRAME.tile.w,
    frameHeight: FRAME.tile.h,
  });
  scene.load.spritesheet('rain_drop', `${b}/rain_drop.png`, { frameWidth: 7, frameHeight: 180 });

  scene.load.spritesheet('player_sheet', `${b}/player.png`, {
    frameWidth: FRAME.player.w,
    frameHeight: FRAME.player.h,
  });
  scene.load.spritesheet('monster_1_sheet', `${b}/monster_1.png`, {
    frameWidth: FRAME.monster1.w,
    frameHeight: FRAME.monster1.h,
  });
  scene.load.spritesheet('monster_2_sheet', `${b}/monster_2.png`, {
    frameWidth: FRAME.monster2.w,
    frameHeight: FRAME.monster2.h,
  });
  scene.load.spritesheet('monster_3_sheet', `${b}/monster_3.png`, {
    frameWidth: FRAME.monster3.w,
    frameHeight: FRAME.monster3.h,
  });
  scene.load.spritesheet('boss_sheet', `${b}/boss.png`, {
    frameWidth: FRAME.boss.w,
    frameHeight: FRAME.boss.h,
  });
  scene.load.spritesheet('man_sheet', `${b}/man_1.png`, {
    frameWidth: FRAME.man.w,
    frameHeight: FRAME.man.h,
  });
  scene.load.spritesheet('fire_sheet', `${b}/fire_stand.png`, {
    frameWidth: FRAME.fire.w,
    frameHeight: FRAME.fire.h,
  });
  scene.load.spritesheet('fire_front_sheet', `${b}/fire_front.png`, {
    frameWidth: 32,
    frameHeight: 32,
  });
  scene.load.spritesheet('fire_side_sheet', `${b}/fire_side.png`, {
    frameWidth: 32,
    frameHeight: 32,
  });
  scene.load.spritesheet('gate_sheet', `${b}/gate.png`, {
    frameWidth: FRAME.gate.w,
    frameHeight: FRAME.gate.h,
  });
  scene.load.spritesheet('boss_gate_sheet', `${b}/boss_gate.png`, {
    frameWidth: 64,
    frameHeight: 64,
  });
  scene.load.spritesheet('switch_sheet', `${b}/switch.png`, {
    frameWidth: FRAME.switch.w,
    frameHeight: FRAME.switch.h,
  });
  scene.load.spritesheet('box_sheet', `${b}/box_key.png`, {
    frameWidth: FRAME.box.w,
    frameHeight: FRAME.box.h,
  });
  scene.load.spritesheet('box_coin_sheet', `${b}/box_coin.png`, {
    frameWidth: FRAME.box.w,
    frameHeight: FRAME.box.h,
  });
  scene.load.spritesheet('blood_sheet', `${b}/blood.png`, { frameWidth: 16, frameHeight: 16 });
  scene.load.spritesheet('blood_splatter_sheet', `${b}/blood_splatter.png`, {
    frameWidth: 32,
    frameHeight: 32,
  });
  scene.load.image('bridge_img', `${b}/bridge.png`);
  scene.load.image('bridge_fog', `${b}/bridge_fog.png`);
  scene.load.spritesheet('intro_anim', `${b}/intro_animation.png`, {
    frameWidth: 64,
    frameHeight: 64,
  });
  scene.load.image('controls_img', `${b}/controls.png`);
  scene.load.image('bg_hell', `${b}/act_1/background.png`);
  scene.load.image('bg_grave', `${b}/act_2/grave.png`);
  scene.load.image('bg_platform', `${b}/act_1/platform.png`);
  scene.load.image('bg_altar', `${b}/act_1/altar.png`);
  scene.load.image('hell_sign', `${b}/act_1/hell_sign.png`);
  scene.load.spritesheet('platform_demon', `${b}/act_1/platform_demon.png`, {
    frameWidth: 64,
    frameHeight: 64,
  });
  scene.load.image('player_light', `${b}/player_light_mask.png`);
  scene.load.image('small_light', `${b}/small_light_mask.png`);
  scene.load.image('stand_light', `${b}/stand_light_mask.png`);

  const audioBase = `${b}/Sound/AudioStreams`;
  scene.load.audio('mus_intro', `${audioBase}/mus_intro.ogg`);
  scene.load.audio('mus_gameplay', `${audioBase}/mus_gameplay.ogg`);
  scene.load.audio('mus_gameoff', `${audioBase}/mus_gameoff.ogg`);
  scene.load.audio('amb_rain', `${audioBase}/amb_Rain.ogg`);
  scene.load.audio('amb_hell', `${audioBase}/amb_hell_noise.ogg`);

  scene.load.image('aldar_full', ALDAR_ASSET);
}

export function createDaemonAnimations(scene: Phaser.Scene): void {
  createAldarTextures(scene);

  if (!scene.anims.exists('player_idle')) {
    scene.anims.create({
      key: 'player_idle',
      frames: PLAYER_FRAMES.idle.map((f) => ({ key: 'player_sheet', frame: f })),
      frameRate: 5,
      repeat: -1,
    });
    scene.anims.create({
      key: 'player_run',
      frames: PLAYER_FRAMES.run.map((f) => ({ key: 'player_sheet', frame: f })),
      frameRate: 10,
      repeat: -1,
    });
    scene.anims.create({
      key: 'player_pick',
      frames: PLAYER_FRAMES.pick.map((f) => ({ key: 'player_sheet', frame: f })),
      frameRate: 8,
      repeat: 0,
    });
    scene.anims.create({
      key: 'player_attack_r',
      frames: PLAYER_FRAMES.attackRight.map((f) => ({ key: 'player_sheet', frame: f })),
      frameRate: 12,
      repeat: 0,
    });
    scene.anims.create({
      key: 'player_attack_l',
      frames: PLAYER_FRAMES.attackLeft.map((f) => ({ key: 'player_sheet', frame: f })),
      frameRate: 12,
      repeat: 0,
    });
  }

  const anims: [string, string, number, number][] = [
    ['monster_1_idle', 'monster_1_sheet', 0, 3],
    ['monster_1_run', 'monster_1_sheet', 8, 15],
    ['monster_2_idle', 'monster_2_sheet', 0, 3],
    ['monster_2_run', 'monster_2_sheet', 8, 15],
    ['monster_3_idle', 'monster_3_sheet', 0, 3],
    ['monster_3_run', 'monster_3_sheet', 8, 15],
    ['fire_anim', 'fire_sheet', 0, 5],
    ['boss_idle', 'boss_sheet', 0, 3],
  ];

  anims.forEach(([key, sheet, start, end]) => {
    if (!scene.anims.exists(key)) {
      scene.anims.create({
        key,
        frames: scene.anims.generateFrameNumbers(sheet, { start, end }),
        frameRate: key.includes('run') ? 10 : 6,
        repeat: -1,
      });
    }
  });

  if (!scene.anims.exists('human_body_idle')) {
    scene.anims.create({
      key: 'human_body_idle',
      frames: scene.anims.generateFrameNumbers('player_sheet', { start: 0, end: 3 }),
      frameRate: 5,
      repeat: -1,
    });
    scene.anims.create({
      key: 'human_body_run',
      frames: scene.anims.generateFrameNumbers('player_sheet', { start: 16, end: 23 }),
      frameRate: 10,
      repeat: -1,
    });
    scene.anims.create({
      key: 'human_legs_run',
      frames: scene.anims.generateFrameNumbers('player_sheet', { start: 32, end: 39 }),
      frameRate: 10,
      repeat: -1,
    });
    scene.anims.create({
      key: 'demon_desk_idle',
      frames: scene.anims.generateFrameNumbers('platform_demon', { start: 11, end: 12 }),
      frameRate: 4,
      repeat: -1,
    });
  }

  if (!scene.anims.exists('intro_player')) {
    scene.anims.create({
      key: 'intro_player',
      frames: scene.anims.generateFrameNumbers('intro_anim', { start: 0, end: 55 }),
      frameRate: 8,
      repeat: -1,
    });
  }

  const aldarAnimKeys = ['aldar_idle', 'aldar_walk', 'aldar_wave', 'aldar_attack'] as const;
  aldarAnimKeys.forEach((key) => {
    if (scene.anims.exists(key)) scene.anims.remove(key);
  });
  if (scene.textures.exists(aldarFrameKey(0))) {
    scene.anims.create({
      key: 'aldar_idle',
      frames: ALDAR_FRAMES.idle.map((f) => ({ key: aldarFrameKey(f), frame: 0 })),
      frameRate: 5,
      repeat: -1,
    });
    scene.anims.create({
      key: 'aldar_walk',
      frames: ALDAR_FRAMES.walk.map((f) => ({ key: aldarFrameKey(f), frame: 0 })),
      frameRate: 8,
      repeat: -1,
    });
    scene.anims.create({
      key: 'aldar_wave',
      frames: ALDAR_FRAMES.wave.map((f) => ({ key: aldarFrameKey(f), frame: 0 })),
      frameRate: 6,
      repeat: 0,
    });
    scene.anims.create({
      key: 'aldar_attack',
      frames: ALDAR_FRAMES.attack.map((f) => ({ key: aldarFrameKey(f), frame: 0 })),
      frameRate: 10,
      repeat: 0,
    });
  }
}

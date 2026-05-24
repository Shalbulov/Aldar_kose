import Phaser from 'phaser';
import { ASSET_BASE, FRAME, PLAYER_FRAMES } from './daemonConfig';
import { createTilesetTextures } from './DaemonLevelBuilder';

export function registerBootAssets(scene: Phaser.Scene): void {
  const b = ASSET_BASE;

  scene.load.image('tileset_full', `${b}/tileset.png`);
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
  scene.load.spritesheet('man_sheet', `${b}/man.png`, {
    frameWidth: FRAME.man.w,
    frameHeight: FRAME.man.h,
  });
  scene.load.spritesheet('fire_sheet', `${b}/fire_stand.png`, {
    frameWidth: FRAME.fire.w,
    frameHeight: FRAME.fire.h,
  });
  scene.load.spritesheet('gate_sheet', `${b}/gate.png`, {
    frameWidth: FRAME.gate.w,
    frameHeight: FRAME.gate.h,
  });
  scene.load.spritesheet('switch_sheet', `${b}/switch.png`, {
    frameWidth: FRAME.switch.w,
    frameHeight: FRAME.switch.h,
  });
  scene.load.spritesheet('box_sheet', `${b}/box_key.png`, {
    frameWidth: FRAME.box.w,
    frameHeight: FRAME.box.h,
  });

  scene.load.image('bg_hell', `${b}/act_1/background.png`);
  scene.load.image('bg_grave', `${b}/act_2/grave.png`);
  scene.load.image('bg_platform', `${b}/act_1/platform.png`);
  scene.load.image('player_light', `${b}/player_light_mask.png`);
  scene.load.spritesheet('box_coin_sheet', `${b}/box_coin.png`, {
    frameWidth: FRAME.box.w,
    frameHeight: FRAME.box.h,
  });
}

export function createGameAnimations(scene: Phaser.Scene): void {
  createTilesetTextures(scene);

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
    key: 'monster_1_idle',
    frames: scene.anims.generateFrameNumbers('monster_1_sheet', { start: 0, end: 3 }),
    frameRate: 6,
    repeat: -1,
  });
  scene.anims.create({
    key: 'monster_1_run',
    frames: scene.anims.generateFrameNumbers('monster_1_sheet', { start: 8, end: 15 }),
    frameRate: 10,
    repeat: -1,
  });
  scene.anims.create({
    key: 'monster_2_idle',
    frames: scene.anims.generateFrameNumbers('monster_2_sheet', { start: 0, end: 3 }),
    frameRate: 6,
    repeat: -1,
  });
  scene.anims.create({
    key: 'fire_anim',
    frames: scene.anims.generateFrameNumbers('fire_sheet', { start: 0, end: 5 }),
    frameRate: 8,
    repeat: -1,
  });
  scene.anims.create({
    key: 'man_idle',
    frames: scene.anims.generateFrameNumbers('man_sheet', { start: 0, end: 3 }),
    frameRate: 4,
    repeat: -1,
  });
}

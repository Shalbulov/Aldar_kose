import Phaser from 'phaser';
import { ALDAR_FRAMES, ALDAR_ORIGIN_Y, ALDAR_SCALE, aldarFrameKey, getAldarCrop } from '../aldar/aldarConfig';
import { stripNearBlack } from '../aldar/stripNearBlack';

/** Нарезает кадры из PNG-спрайтшита (прозрачный фон). */
export function createAldarTextures(scene: Phaser.Scene): void {
  if (scene.textures.exists(aldarFrameKey(0))) return;
  if (!scene.textures.exists('aldar_full')) {
    console.warn('[Aldar] aldar_full not loaded — skip frame cut');
    return;
  }

  const src = scene.textures.get('aldar_full').getSourceImage() as HTMLImageElement;
  if (!src || !src.width) return;

  const indices = [...new Set([
    ...ALDAR_FRAMES.idle,
    ...ALDAR_FRAMES.walk,
    ...ALDAR_FRAMES.wave,
    ...ALDAR_FRAMES.attack,
  ])];

  indices.forEach((index) => {
    const { sx, sy, w, h } = getAldarCrop(index);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { alpha: true })!;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(src, sx, sy, w, h, 0, 0, w, h);
    stripNearBlack(ctx, w, h);
    scene.textures.addCanvas(aldarFrameKey(index), canvas);
  });
}

/** Визуал Алдар Көсе — side-view анимации. */
export class AldarPlayerVisual extends Phaser.GameObjects.Container {
  private sprite: Phaser.GameObjects.Sprite;
  private running = false;

  constructor(scene: Phaser.Scene, x: number, y: number, depth = 10) {
    super(scene, x, y);

    const tex = scene.textures.exists(aldarFrameKey(0)) ? aldarFrameKey(0) : 'aldar_full';
    this.sprite = new Phaser.GameObjects.Sprite(scene, 0, 0, tex);
    this.sprite.setOrigin(0.5, ALDAR_ORIGIN_Y);
    this.add(this.sprite);
    this.setDepth(depth);
    this.setScale(ALDAR_SCALE);
    scene.add.existing(this);
    this.playIdle();
  }

  playIdle(): void {
    this.running = false;
    if (this.sprite.anims.currentAnim?.key === 'aldar_idle') return;
    if (this.scene.anims.exists('aldar_idle')) {
      this.sprite.play('aldar_idle');
    } else if (this.scene.textures.exists(aldarFrameKey(0))) {
      this.sprite.setTexture(aldarFrameKey(0));
    }
  }

  playRun(): void {
    if (this.running && this.sprite.anims.currentAnim?.key === 'aldar_walk') return;
    this.running = true;
    if (this.scene.anims.exists('aldar_walk')) {
      this.sprite.play('aldar_walk');
    }
  }

  playAttack(_facingRight: boolean, onComplete?: () => void): void {
    this.running = false;
    let done = false;
    let fallbackTimer: Phaser.Time.TimerEvent | null = null;

    const finish = () => {
      if (done) return;
      done = true;
      fallbackTimer?.remove();
      this.sprite.off('animationcomplete', onAnimComplete);
      this.restoreIdleFrame();
      onComplete?.();
    };

    const onAnimComplete = (anim: Phaser.Animations.Animation) => {
      if (anim.key === 'aldar_attack') finish();
    };

    if (!this.scene.anims.exists('aldar_attack')) {
      finish();
      return;
    }

    this.sprite.off('animationcomplete', onAnimComplete);
    this.sprite.anims.stop();
    this.sprite.on('animationcomplete', onAnimComplete);
    this.sprite.play({ key: 'aldar_attack', startFrame: 0 });
    // 4 кадра × 100 ms + запас
    fallbackTimer = this.scene.time.delayedCall(550, finish);
  }

  /** Гарантированно показывает первый idle-кадр после атаки. */
  private restoreIdleFrame(): void {
    this.sprite.anims.stop();
    if (this.scene.textures.exists(aldarFrameKey(0))) {
      this.sprite.setTexture(aldarFrameKey(0));
    }
    if (this.scene.anims.exists('aldar_idle')) {
      this.sprite.play('aldar_idle', true);
    }
  }

  playPick(): void {
    this.running = false;
    if (this.scene.anims.exists('aldar_wave')) {
      this.sprite.play('aldar_wave');
    }
  }

  setFacingRight(right: boolean): void {
    this.sprite.setFlipX(!right);
  }

  flashDamage(): void {
    this.sprite.setTint(0xff5555);
    this.scene.time.delayedCall(150, () => {
      if (this.active) this.sprite.clearTint();
    });
  }

  clearTint(): void {
    this.sprite.clearTint();
  }

  showDead(): void {
    this.sprite.setTint(0x666666);
    this.setAlpha(1);
  }

  applyLightPipeline(): void {}

  clearLightPipeline(): void {
    this.sprite.resetPipeline();
  }
}

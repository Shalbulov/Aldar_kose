import { Howl } from 'howler';
import { ASSET_BASE } from '../assets/daemonConfig';

export class SoundManager {
  private static sounds: Map<string, Howl> = new Map();
  private static currentMusic: Howl | null = null;
  private static initialized = false;

  static init(): void {
    if (this.initialized) return;
    const entries: Record<string, { src: string; loop?: boolean; volume?: number }> = {
      music_gameplay: { src: `${ASSET_BASE}/Sound/AudioStreams/mus_gameplay.ogg`, loop: true, volume: 0.4 },
      music_intro: { src: `${ASSET_BASE}/Sound/AudioStreams/mus_intro.ogg`, loop: true, volume: 0.4 },
      ambient_hell: { src: `${ASSET_BASE}/Sound/AudioStreams/amb_hell_noise.ogg`, loop: true, volume: 0.25 },
      ambient_rain: { src: `${ASSET_BASE}/Sound/AudioStreams/amb_Rain.ogg`, loop: true, volume: 0.25 },
      sfx_footstep: { src: `${ASSET_BASE}/Sound/Sfx/env_hit_rock_wall1.wav`, volume: 0.35 },
      sfx_box: { src: `${ASSET_BASE}/Sound/Sfx/inter_rockbox_hit.wav`, volume: 0.55 },
    };
    Object.entries(entries).forEach(([key, cfg]) => {
      this.sounds.set(key, new Howl({ src: [cfg.src], loop: cfg.loop ?? false, volume: cfg.volume ?? 0.5 }));
    });
    this.initialized = true;
  }

  static play(key: string): void {
    this.sounds.get(key)?.play();
  }

  static playMusic(key: string): void {
    if (this.currentMusic?.playing()) {
      const prev = this.currentMusic;
      prev.fade(prev.volume(), 0, 600);
      setTimeout(() => prev.stop(), 650);
    }
    const music = this.sounds.get(key);
    if (!music) return;
    music.volume(0);
    music.play();
    music.fade(0, music.volume() || 0.4, 1000);
    this.currentMusic = music;
  }
}

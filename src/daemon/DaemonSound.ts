import { Howl } from 'howler';
import { ASSET_BASE } from './daemonConfig';

class DaemonSoundManager {
  private sounds = new Map<string, Howl>();
  private music: Howl | null = null;
  private ambient: Howl | null = null;
  private ready = false;

  init(): void {
    if (this.ready) return;
    const entries: Record<string, { src: string; loop?: boolean; volume?: number }> = {
      mus_intro: { src: `${ASSET_BASE}/Sound/AudioStreams/mus_intro.ogg`, loop: true, volume: 0.45 },
      mus_gameplay: { src: `${ASSET_BASE}/Sound/AudioStreams/mus_gameplay.ogg`, loop: true, volume: 0.45 },
      mus_gameoff: { src: `${ASSET_BASE}/Sound/AudioStreams/mus_gameoff.ogg`, loop: true, volume: 0.4 },
      amb_rain: { src: `${ASSET_BASE}/Sound/AudioStreams/amb_Rain.ogg`, loop: true, volume: 0.3 },
      amb_hell: { src: `${ASSET_BASE}/Sound/AudioStreams/amb_hell_noise.ogg`, loop: true, volume: 0.25 },
      sfx_coin: { src: `${ASSET_BASE}/Sound/Sfx/inter_coin.wav`, volume: 0.6 },
      sfx_lever: { src: `${ASSET_BASE}/Sound/Sfx/inter_lever.wav`, volume: 0.6 },
      sfx_box: { src: `${ASSET_BASE}/Sound/Sfx/inter_rockbox_hit1.wav`, volume: 0.55 },
      sfx_sword: { src: `${ASSET_BASE}/Sound/Sfx/p_sword_sweep1.wav`, volume: 0.5 },
      sfx_teleport_in: { src: `${ASSET_BASE}/Sound/Sfx/p_teleport_in.wav`, volume: 0.5 },
      sfx_teleport_out: { src: `${ASSET_BASE}/Sound/Sfx/p_teleport_out.wav`, volume: 0.5 },
    };
    Object.entries(entries).forEach(([key, cfg]) => {
      this.sounds.set(key, new Howl({ src: [cfg.src], loop: cfg.loop ?? false, volume: cfg.volume ?? 0.5 }));
    });
    this.ready = true;
  }

  play(key: string): void {
    this.sounds.get(key)?.play();
  }

  playMusic(key: string): void {
    this.stopMusic();
    const m = this.sounds.get(key);
    if (!m) return;
    m.play();
    this.music = m;
  }

  playAmbient(key: string): void {
    this.stopAmbient();
    const a = this.sounds.get(key);
    if (!a) return;
    a.play();
    this.ambient = a;
  }

  stopMusic(): void {
    this.music?.stop();
    this.music = null;
  }

  stopAmbient(): void {
    this.ambient?.stop();
    this.ambient = null;
  }

  stopAll(): void {
    this.stopMusic();
    this.stopAmbient();
  }
}

export const daemonSound = new DaemonSoundManager();

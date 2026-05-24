/// <reference types="vite/client" />

import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from './daemon/daemonConfig';
import { DaemonBootScene } from './daemon/scenes/DaemonBootScene';
import { DaemonStartScene } from './daemon/scenes/DaemonStartScene';
import { DaemonIntroScene, DaemonControlsScene } from './daemon/scenes/DaemonIntroScene';
import { DaemonAct1Scene } from './daemon/scenes/DaemonAct1Scene';
import { DaemonAct2Scene } from './daemon/scenes/DaemonAct2Scene';
import { DaemonAct3Scene } from './daemon/scenes/DaemonAct3Scene';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.WEBGL,
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  parent: 'game-container',
  backgroundColor: '#060608',
  pixelArt: true,
  roundPixels: true,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 0 },
      debug: false,
    },
  },
  scene: [
    DaemonBootScene,
    DaemonStartScene,
    DaemonIntroScene,
    DaemonControlsScene,
    DaemonAct1Scene,
    DaemonAct2Scene,
    DaemonAct3Scene,
  ],
};

let game: Phaser.Game | null = null;

function startGame(): void {
  game?.destroy(true);
  game = new Phaser.Game(config);
}

if (document.readyState === 'loading') {
  window.addEventListener('load', startGame);
} else {
  startGame();
}

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    game?.destroy(true);
    game = null;
  });
}

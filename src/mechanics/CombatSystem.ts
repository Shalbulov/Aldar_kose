import Phaser from 'phaser';
import { Player } from '../entities/Player';
import { Enemy } from '../entities/Enemy';
import { gameManager } from '../core/GameManager';

export class CombatSystem {
  private scene: Phaser.Scene;
  private player: Player;
  private enemies: Phaser.GameObjects.Group;

  constructor(scene: Phaser.Scene, player: Player, enemies: Phaser.GameObjects.Group) {
    this.scene = scene;
    this.player = player;
    this.enemies = enemies;

    this.scene.physics.add.overlap(
      player,
      enemies,
      (_p, e) => {
        const enemy = e as Enemy;
        enemy.onPlayerCollision(player);
      },
      undefined,
      this,
    );
  }

  playerAttack(): Enemy | null {
    const attackRange = 30;
    const dir = this.player.flipX ? -1 : 1;
    const ax = this.player.x + dir * attackRange;
    const ay = this.player.y;

    let hit: Enemy | null = null;
    this.enemies.getChildren().forEach((child) => {
      const enemy = child as Enemy;
      if (Math.abs(enemy.x - ax) < 20 && Math.abs(enemy.y - ay) < 20) {
        enemy.takeDamage(15);
        hit = enemy;
      }
    });
    return hit;
  }

  throwTumar(): boolean {
    const stats = gameManager.save.player_stats;
    if (stats.tumarThrows <= 0) return false;
    stats.tumarThrows--;

    const dir = this.player.flipX ? -1 : 1;
    const projectile = this.scene.physics.add.sprite(
      this.player.x + dir * 10,
      this.player.y - 5,
      'box_coin_sheet',
      0,
    );
    projectile.setVelocity(dir * 200, -50);
    projectile.setDepth(8);

    this.scene.physics.add.overlap(projectile, this.enemies, (_proj, enemy) => {
      (enemy as Enemy).stun(2000);
      projectile.destroy();
    });

    this.scene.time.delayedCall(1500, () => projectile.destroy());
    return true;
  }

  trickEnemy(enemy: Enemy): void {
    enemy.stun(3000);
    gameManager.trust.modify(-3);
    gameManager.addJournalEntry('Алдар обманул духа хитростью.');
  }
}

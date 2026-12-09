import { CONFIG } from '../config.js';

export class PhysicsEngine {
  static updatePlayer(player, level, enemies, dt) {
    // 1. Горизонтальное движение и коллизии
    player.x += player.vx * dt;
    this.#resolveHorizontalCollisions(player, level);

    // 2. Вертикальное движение и коллизии
    player.isGrounded = false;
    player.y += player.vy * dt;
    this.#resolveVerticalCollisions(player, level);

    // 3. Проверка столкновения с врагами (если нет неуязвимости)
    if (player.invulnerableTimer <= 0 && this.#checkEnemyCollisions(player, enemies)) {
      if (!this.#takeDamage(player)) {
        return { status: 'dead', coinsCollected: 0 };
      }
    }

    // 4. Проверка триггеров (шипы, монеты, сердечки, финиш)
    return this.#checkTriggers(player, level);
  }

  static #takeDamage(player) {
    player.lives -= 1;
    if (player.lives <= 0) {
      return false;
    }

    player.invulnerableTimer = CONFIG.PLAYER.INVULNERABLE_TIME;
    player.vy = -320;
    return true;
  }

  static #checkEnemyCollisions(player, enemies) {
    const pad = 4;
    for (const enemy of enemies) {
      const overlapX =
        player.x + player.width - pad > enemy.x + pad &&
        player.x + pad < enemy.x + enemy.width - pad;
      const overlapY =
        player.y + player.height - pad > enemy.y + pad &&
        player.y + pad < enemy.y + enemy.height - pad;

      if (overlapX && overlapY) {
        return true;
      }
    }
    return false;
  }

  static #getOverlappingTiles(player, level) {
    const ts = CONFIG.TILE_SIZE;
    const leftCol = Math.floor(player.x / ts);
    const rightCol = Math.floor((player.x + player.width - 0.01) / ts);
    const topRow = Math.floor(player.y / ts);
    const bottomRow = Math.floor((player.y + player.height - 0.01) / ts);

    const tiles = [];
    for (let row = topRow; row <= bottomRow; row++) {
      for (let col = leftCol; col <= rightCol; col++) {
        if (row >= 0 && row < level.rows && col >= 0 && col < level.cols) {
          tiles.push({
            row,
            col,
            id: level.grid[row][col],
          });
        }
      }
    }
    return tiles;
  }

  static #resolveHorizontalCollisions(player, level) {
    if (player.x < 0) {
      player.x = 0;
      player.vx = 0;
    } else if (player.x + player.width > level.width) {
      player.x = level.width - player.width;
      player.vx = 0;
    }

    const ts = CONFIG.TILE_SIZE;
    const tiles = this.#getOverlappingTiles(player, level);

    for (const tile of tiles) {
      if (tile.id === CONFIG.TILES.BLOCK) {
        if (player.vx > 0) {
          player.x = tile.col * ts - player.width;
          player.vx = 0;
        } else if (player.vx < 0) {
          player.x = (tile.col + 1) * ts;
          player.vx = 0;
        }
      }
    }
  }

  static #resolveVerticalCollisions(player, level) {
    const ts = CONFIG.TILE_SIZE;
    const tiles = this.#getOverlappingTiles(player, level);

    for (const tile of tiles) {
      if (tile.id === CONFIG.TILES.BLOCK) {
        if (player.vy > 0) {
          player.y = tile.row * ts - player.height;
          player.vy = 0;
          player.isGrounded = true;
          player.jumpsUsed = 0;
        } else if (player.vy < 0) {
          player.y = (tile.row + 1) * ts;
          player.vy = 0;
        }
      }
    }
  }

  static #checkTriggers(player, level) {
    if (player.y > level.height) {
      return { status: 'dead', coinsCollected: 0 };
    }

    let coinsCollected = 0;
    const tiles = this.#getOverlappingTiles(player, level);

    for (const tile of tiles) {
      if (tile.id === CONFIG.TILES.SPIKE) {
        if (player.invulnerableTimer <= 0) {
          if (!this.#takeDamage(player)) {
            return { status: 'dead', coinsCollected };
          }
        }
      }

      if (tile.id === CONFIG.TILES.COIN) {
        level.grid[tile.row][tile.col] = CONFIG.TILES.EMPTY;
        coinsCollected++;
      }

      if (tile.id === CONFIG.TILES.HEART) {
        level.grid[tile.row][tile.col] = CONFIG.TILES.EMPTY;
        player.lives += 1;
      }

      if (tile.id === CONFIG.TILES.FINISH) {
        return { status: 'win', coinsCollected };
      }
    }

    return { status: 'playing', coinsCollected };
  }
}

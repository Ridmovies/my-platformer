import { CONFIG } from '../config.js';

export class PhysicsEngine {
  static updatePlayer(player, level, dt) {
    // 1. Движение и коллизии по горизонтали (X)
    player.x += player.vx * dt;
    this.#resolveHorizontalCollisions(player, level);

    // 2. Движение и коллизии по вертикали (Y)
    player.isGrounded = false;
    player.y += player.vy * dt;
    this.#resolveVerticalCollisions(player, level);

    // 3. Проверка интерактивных тайлов (шипы, монеты, финиш)
    return this.#checkTriggers(player, level);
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
    // Не даём выйти за левый/правый край уровня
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
          // Приземление сверху на блок
          player.y = tile.row * ts - player.height;
          player.vy = 0;
          player.isGrounded = true;
        } else if (player.vy < 0) {
          // Удар головой о потолок
          player.y = (tile.row + 1) * ts;
          player.vy = 0;
        }
      }
    }
  }

  static #checkTriggers(player, level) {
    // Падение в пропасть ниже карты
    if (player.y > level.height) {
      return { status: 'dead', coinsCollected: 0 };
    }

    let coinsCollected = 0;
    const tiles = this.#getOverlappingTiles(player, level);

    for (const tile of tiles) {
      if (tile.id === CONFIG.TILES.SPIKE) {
        return { status: 'dead', coinsCollected };
      }

      if (tile.id === CONFIG.TILES.COIN) {
        // Убираем собранную монетку с карты
        level.grid[tile.row][tile.col] = CONFIG.TILES.EMPTY;
        coinsCollected++;
      }

      if (tile.id === CONFIG.TILES.FINISH) {
        return { status: 'win', coinsCollected };
      }
    }

    return { status: 'playing', coinsCollected };
  }
}

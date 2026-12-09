import { CONFIG } from '../config.js';
import { PrimitiveRenderer } from './primitiveRenderer.js';
import { SpriteLoader } from './spriteLoader.js';
import { drawPlayerSprite } from './sprites/playerSprite.js';
import { drawCoinSprite } from './sprites/coinSprite.js';
import { drawBlockSprite } from './sprites/blockSprite.js';
import { drawSpikeSprite } from './sprites/spikeSprite.js';
import { drawEnemySprite } from './sprites/enemySprite.js';

export class SpriteRenderer extends PrimitiveRenderer {
  constructor(ctx) {
    super(ctx);
    this.loader = new SpriteLoader();

    // Подключаем спрайты (если файла ещё нет в assets/images/ — сработает примитив)
    this.loader.load('player', './assets/images/player.png');
    this.loader.load('coin', './assets/images/coin.png');
    this.loader.load('block', './assets/images/block.png');
    this.loader.load('spike', './assets/images/spike.png');
    this.loader.load('enemy', './assets/images/enemy.png');
  }

  drawLevel(level, camera) {
    const coinImg = this.loader.get('coin');
    const blockImg = this.loader.get('block');
    const spikeImg = this.loader.get('spike');

    // Собираем ID тайлов, для которых уже есть картинки
    const skipIds = new Set();
    if (coinImg) skipIds.add(CONFIG.TILES.COIN);
    if (blockImg) skipIds.add(CONFIG.TILES.BLOCK);
    if (spikeImg) skipIds.add(CONFIG.TILES.SPIKE);

    // Рисуем примитивами только те тайлы, у которых ещё нет картинок
    super.drawLevel(level, camera, skipIds);

    if (skipIds.size === 0) return;

    const ts = CONFIG.TILE_SIZE;
    const startCol = Math.max(0, Math.floor(camera.x / ts));
    const endCol = Math.min(level.cols - 1, Math.ceil((camera.x + camera.width) / ts));
    const startRow = Math.max(0, Math.floor(camera.y / ts));
    const endRow = Math.min(level.rows - 1, Math.ceil((camera.y + camera.height) / ts));

    for (let row = startRow; row <= endRow; row++) {
      for (let col = startCol; col <= endCol; col++) {
        const tileId = level.grid[row][col];

        if (tileId === CONFIG.TILES.COIN && coinImg) {
          drawCoinSprite(this.ctx, coinImg, col, row, camera);
        } else if (tileId === CONFIG.TILES.BLOCK && blockImg) {
          drawBlockSprite(this.ctx, blockImg, col, row, camera);
        } else if (tileId === CONFIG.TILES.SPIKE && spikeImg) {
          drawSpikeSprite(this.ctx, spikeImg, col, row, camera);
        }
      }
    }
  }

  drawPlayer(player, camera) {
    const playerImg = this.loader.get('player');
    if (!playerImg) {
      super.drawPlayer(player, camera);
      return;
    }

    drawPlayerSprite(this.ctx, playerImg, player, camera);
  }

  drawEnemies(enemies, camera) {
    const enemyImg = this.loader.get('enemy');
    if (!enemyImg) {
      super.drawEnemies(enemies, camera);
      return;
    }

    for (const enemy of enemies) {
      const screenX = Math.round(enemy.x - camera.x);
      if (screenX + enemy.width < 0 || screenX > CONFIG.CANVAS_WIDTH) continue;

      drawEnemySprite(this.ctx, enemyImg, enemy, camera);
    }
  }
}

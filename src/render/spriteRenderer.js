import { CONFIG } from '../config.js';
import { PrimitiveRenderer } from './primitiveRenderer.js';
import { SpriteLoader } from './spriteLoader.js';
import { drawPlayerSprite } from './sprites/playerSprite.js';
import { drawCoinSprite } from './sprites/coinSprite.js';

export class SpriteRenderer extends PrimitiveRenderer {
  constructor(ctx) {
    super(ctx);
    this.loader = new SpriteLoader();

    // Подключаем нужные картинки
    this.loader.load('player', './assets/images/player.png');
    this.loader.load('coin', './assets/images/coin.png');
  }

  drawLevel(level, camera) {
    // Рисуем базовый уровень примитивами
    super.drawLevel(level, camera);

    // Если загружен спрайт монетки — заменяем жёлтые кружки на картинку
    const coinImg = this.loader.get('coin');
    if (!coinImg) return;

    const ts = CONFIG.TILE_SIZE;
    const startCol = Math.max(0, Math.floor(camera.x / ts));
    const endCol = Math.min(level.cols - 1, Math.ceil((camera.x + camera.width) / ts));
    const startRow = Math.max(0, Math.floor(camera.y / ts));
    const endRow = Math.min(level.rows - 1, Math.ceil((camera.y + camera.height) / ts));

    for (let row = startRow; row <= endRow; row++) {
      for (let col = startCol; col <= endCol; col++) {
        if (level.grid[row][col] === CONFIG.TILES.COIN) {
          // Очищаем дефолтный кружок под монеткой и рисуем спрайт
          const x = Math.round(col * ts - camera.x);
          const y = Math.round(row * ts - camera.y);
          this.ctx.fillStyle = CONFIG.COLORS.BACKGROUND;
          this.ctx.fillRect(x + 2, y + 2, ts - 4, ts - 4);

          drawCoinSprite(this.ctx, coinImg, col, row, camera);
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
}

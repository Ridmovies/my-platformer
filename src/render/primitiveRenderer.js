import { CONFIG } from '../config.js';

export class PrimitiveRenderer {
  constructor(ctx) {
    this.ctx = ctx;
  }

  clear() {
    this.ctx.fillStyle = CONFIG.COLORS.BACKGROUND;
    this.ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);
  }

  drawDebugGrid(camera) {
    const ts = CONFIG.TILE_SIZE;
    this.ctx.strokeStyle = CONFIG.COLORS.GRID;
    this.ctx.lineWidth = 1;

    const offsetX = -(camera.x % ts);
    const offsetY = -(camera.y % ts);

    for (let x = offsetX; x <= CONFIG.CANVAS_WIDTH; x += ts) {
      this.ctx.beginPath();
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, CONFIG.CANVAS_HEIGHT);
      this.ctx.stroke();
    }

    for (let y = offsetY; y <= CONFIG.CANVAS_HEIGHT; y += ts) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(CONFIG.CANVAS_WIDTH, y);
      this.ctx.stroke();
    }
  }

  drawLevel(level, camera) {
    const ts = CONFIG.TILE_SIZE;

    const startCol = Math.max(0, Math.floor(camera.x / ts));
    const endCol = Math.min(level.cols - 1, Math.ceil((camera.x + camera.width) / ts));
    const startRow = Math.max(0, Math.floor(camera.y / ts));
    const endRow = Math.min(level.rows - 1, Math.ceil((camera.y + camera.height) / ts));

    for (let row = startRow; row <= endRow; row++) {
      for (let col = startCol; col <= endCol; col++) {
        const tileId = level.grid[row][col];
        if (tileId === CONFIG.TILES.EMPTY) continue;

        const x = Math.round(col * ts - camera.x);
        const y = Math.round(row * ts - camera.y);

        if (tileId === CONFIG.TILES.BLOCK) {
          this.ctx.fillStyle = CONFIG.COLORS.BLOCK;
          this.ctx.fillRect(x, y, ts, ts);
          this.ctx.strokeStyle = CONFIG.COLORS.BLOCK_BORDER;
          this.ctx.lineWidth = 2;
          this.ctx.strokeRect(x + 1, y + 1, ts - 2, ts - 2);
        } else if (tileId === CONFIG.TILES.SPIKE) {
          this.ctx.fillStyle = CONFIG.COLORS.SPIKE;
          this.ctx.beginPath();
          this.ctx.moveTo(x + 4, y + ts);
          this.ctx.lineTo(x + ts / 2, y + 10);
          this.ctx.lineTo(x + ts - 4, y + ts);
          this.ctx.closePath();
          this.ctx.fill();
        } else if (tileId === CONFIG.TILES.COIN) {
          this.ctx.fillStyle = CONFIG.COLORS.COIN;
          this.ctx.beginPath();
          this.ctx.arc(x + ts / 2, y + ts / 2, ts * 0.25, 0, Math.PI * 2);
          this.ctx.fill();
        } else if (tileId === CONFIG.TILES.HEART) {
          this.ctx.fillStyle = CONFIG.COLORS.HEART;
          const cx = x + ts / 2;
          const cy = y + ts / 2;
          this.ctx.beginPath();
          this.ctx.moveTo(cx, cy + 9);
          this.ctx.bezierCurveTo(cx - 14, cy - 2, cx - 8, cy - 13, cx, cy - 5);
          this.ctx.bezierCurveTo(cx + 8, cy - 13, cx + 14, cy - 2, cx, cy + 9);
          this.ctx.fill();
        } else if (tileId === CONFIG.TILES.FINISH) {
          this.ctx.fillStyle = CONFIG.COLORS.FINISH;
          this.ctx.fillRect(x + 6, y + 4, ts - 12, ts - 4);
        }
      }
    }
  }

  drawPlayer(player, camera) {
    const screenX = Math.round(player.x - camera.x);
    const screenY = Math.round(player.y - camera.y);

    // Шлейф скорости при высоком разгоне
    if (player.speedRatio > 0.4) {
      this.ctx.fillStyle = 'rgba(249, 226, 175, 0.25)';
      const trailOffset = -player.facing * Math.round(12 * player.speedRatio);
      this.ctx.fillRect(screenX + trailOffset, screenY + 2, player.width, player.height - 4);
    }

    // Цвет героя: ярко-голубой во время неуязвимости, золотой на пике скорости, иначе обычный
    if (player.invulnerableTimer > 0) {
      this.ctx.fillStyle = '#00e5ff';
    } else if (player.speedRatio >= 0.95) {
      this.ctx.fillStyle = CONFIG.COLORS.PLAYER_SPRINT;
    } else {
      this.ctx.fillStyle = CONFIG.COLORS.PLAYER;
    }

    this.ctx.fillRect(screenX, screenY, player.width, player.height);

    // Глаз героя
    this.ctx.fillStyle = CONFIG.COLORS.PLAYER_EYE;
    const eyeSize = 6;
    const eyeY = screenY + 8;
    const eyeX =
      player.facing === 1
        ? screenX + player.width - eyeSize - 4
        : screenX + 4;

    this.ctx.fillRect(eyeX, eyeY, eyeSize, eyeSize);
  }

  drawEnemies(enemies, camera) {
    for (const enemy of enemies) {
      const screenX = Math.round(enemy.x - camera.x);
      const screenY = Math.round(enemy.y - camera.y);

      if (screenX + enemy.width < 0 || screenX > CONFIG.CANVAS_WIDTH) continue;

      this.ctx.fillStyle = CONFIG.COLORS.ENEMY;
      this.ctx.fillRect(screenX, screenY, enemy.width, enemy.height);

      this.ctx.fillStyle = CONFIG.COLORS.ENEMY_EYE;
      const eyeSize = 6;
      const eyeY = screenY + 8;
      const eyeX =
        enemy.direction === 1
          ? screenX + enemy.width - eyeSize - 4
          : screenX + 4;

      this.ctx.fillRect(eyeX, eyeY, eyeSize, eyeSize);
    }
  }
}

import { CONFIG } from '../config.js';

export class PrimitiveRenderer {
  constructor(ctx) {
    this.ctx = ctx;
  }

  clear() {
    this.ctx.fillStyle = CONFIG.COLORS.BACKGROUND;
    this.ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);
  }

  drawDebugGrid() {
    this.ctx.strokeStyle = CONFIG.COLORS.GRID;
    this.ctx.lineWidth = 1;

    for (let x = 0; x <= CONFIG.CANVAS_WIDTH; x += CONFIG.TILE_SIZE) {
      this.ctx.beginPath();
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, CONFIG.CANVAS_HEIGHT);
      this.ctx.stroke();
    }

    for (let y = 0; y <= CONFIG.CANVAS_HEIGHT; y += CONFIG.TILE_SIZE) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(CONFIG.CANVAS_WIDTH, y);
      this.ctx.stroke();
    }
  }

  drawLevel(level) {
    const ts = CONFIG.TILE_SIZE;

    for (let row = 0; row < level.rows; row++) {
      for (let col = 0; col < level.cols; col++) {
        const tileId = level.grid[row][col];
        if (tileId === CONFIG.TILES.EMPTY) continue;

        const x = col * ts;
        const y = row * ts;

        if (tileId === CONFIG.TILES.BLOCK) {
          this.ctx.fillStyle = CONFIG.COLORS.BLOCK;
          this.ctx.fillRect(x, y, ts, ts);
          this.ctx.strokeStyle = CONFIG.COLORS.BLOCK_BORDER;
          this.ctx.lineWidth = 2;
          this.ctx.strokeRect(x + 1, y + 1, ts - 2, ts - 2);
        } else if (tileId === CONFIG.TILES.SPIKE) {
          // Треугольный шип
          this.ctx.fillStyle = CONFIG.COLORS.SPIKE;
          this.ctx.beginPath();
          this.ctx.moveTo(x + 4, y + ts);
          this.ctx.lineTo(x + ts / 2, y + 10);
          this.ctx.lineTo(x + ts - 4, y + ts);
          this.ctx.closePath();
          this.ctx.fill();
        } else if (tileId === CONFIG.TILES.COIN) {
          // Круглая монетка по центру тайла
          this.ctx.fillStyle = CONFIG.COLORS.COIN;
          this.ctx.beginPath();
          this.ctx.arc(x + ts / 2, y + ts / 2, ts * 0.25, 0, Math.PI * 2);
          this.ctx.fill();
        } else if (tileId === CONFIG.TILES.FINISH) {
          // Зона финиша
          this.ctx.fillStyle = CONFIG.COLORS.FINISH;
          this.ctx.fillRect(x + 6, y + 4, ts - 12, ts - 4);
        }
      }
    }
  }

  drawPlayer(player) {
    this.ctx.fillStyle = CONFIG.COLORS.PLAYER;
    this.ctx.fillRect(
      Math.round(player.x),
      Math.round(player.y),
      player.width,
      player.height
    );

    this.ctx.fillStyle = CONFIG.COLORS.PLAYER_EYE;
    const eyeSize = 6;
    const eyeY = Math.round(player.y + 8);
    const eyeX =
      player.facing === 1
        ? Math.round(player.x + player.width - eyeSize - 4)
        : Math.round(player.x + 4);

    this.ctx.fillRect(eyeX, eyeY, eyeSize, eyeSize);
  }

  drawUI(score) {
    this.ctx.fillStyle = '#cdd6f4';
    this.ctx.font = 'bold 18px sans-serif';
    this.ctx.fillText(`Монеты: ${score}`, 16, 28);
  }
}

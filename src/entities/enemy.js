import { CONFIG } from '../config.js';

export class Enemy {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.width = CONFIG.ENEMY.WIDTH;
    this.height = CONFIG.ENEMY.HEIGHT;
    this.speed = CONFIG.ENEMY.SPEED;
    this.direction = 1; // 1 — вправо, -1 — влево
  }

  update(dt, level) {
    const nextX = this.x + this.direction * this.speed * dt;
    const ts = CONFIG.TILE_SIZE;

    // Определяем передний край врага по ходу движения
    const frontX = this.direction === 1 ? nextX + this.width : nextX;
    const frontCol = Math.floor(frontX / ts);

    // Ряд на уровне тела врага (проверка стены) и ряд под ногами (проверка обрыва)
    const bodyRow = Math.floor((this.y + this.height / 2) / ts);
    const groundRow = Math.floor((this.y + this.height + 2) / ts);

    const hitWall =
      frontCol < 0 ||
      frontCol >= level.cols ||
      (level.grid[bodyRow] && level.grid[bodyRow][frontCol] === CONFIG.TILES.BLOCK);

    const noGroundAhead =
      groundRow < level.rows &&
      level.grid[groundRow] &&
      level.grid[groundRow][frontCol] !== CONFIG.TILES.BLOCK;

    if (hitWall || noGroundAhead) {
      // Разворот
      this.direction *= -1;
    } else {
      this.x = nextX;
    }
  }
}

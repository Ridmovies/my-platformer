import { CONFIG } from '../config.js';

export class Player {
  constructor(x = CONFIG.PLAYER.START_X, y = CONFIG.PLAYER.START_Y) {
    this.width = CONFIG.PLAYER.WIDTH;
    this.height = CONFIG.PLAYER.HEIGHT;
    this.reset({ x, y });
  }

  reset(spawn) {
    this.x = spawn.x;
    this.y = spawn.y;
    this.vx = 0;
    this.vy = 0;
    this.isGrounded = false;
    this.jumpsUsed = 0;
    this.facing = 1;
  }

  applyInput(dt, input) {
    // 1. Горизонтальное движение
    if (input.keys.left && !input.keys.right) {
      this.vx = -CONFIG.PLAYER_SPEED;
      this.facing = -1;
    } else if (input.keys.right && !input.keys.left) {
      this.vx = CONFIG.PLAYER_SPEED;
      this.facing = 1;
    } else {
      this.vx = 0;
    }

    // Если стоим на земле — восстанавливаем запас прыжков
    if (this.isGrounded) {
      this.jumpsUsed = 0;
    }

    // 2. Обычный и двойной прыжок по новому нажатию
    if (input.keys.jumpPressed) {
      if (this.isGrounded) {
        this.vy = CONFIG.JUMP_FORCE;
        this.isGrounded = false;
        this.jumpsUsed = 1;
      } else if (this.jumpsUsed < CONFIG.MAX_JUMPS) {
        // Если упали с края платформы без прыжка, засчитываем это как прыжок в воздухе
        this.vy = CONFIG.DOUBLE_JUMP_FORCE;
        this.jumpsUsed = CONFIG.MAX_JUMPS;
      }
    }

    // 3. Гравитация
    this.vy += CONFIG.GRAVITY * dt;
  }
}

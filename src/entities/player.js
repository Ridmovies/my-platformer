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
    this.speedRatio = 0;
    this.lives = CONFIG.PLAYER.INITIAL_LIVES;
    this.invulnerableTimer = 0;
  }

  applyInput(dt, input) {
    // Отсчитываем время неуязвимости после потери жизни
    if (this.invulnerableTimer > 0) {
      this.invulnerableTimer = Math.max(0, this.invulnerableTimer - dt);
    }

    const movingLeft = input.keys.left && !input.keys.right;
    const movingRight = input.keys.right && !input.keys.left;

    // 1. Горизонтальное движение с постепенным разгоном
    if (movingLeft || movingRight) {
      const targetDir = movingRight ? 1 : -1;

      if (this.facing !== targetDir) {
        this.facing = targetDir;
        this.vx = targetDir * CONFIG.PLAYER_BASE_SPEED;
      } else {
        const currentAbsSpeed = Math.max(Math.abs(this.vx), CONFIG.PLAYER_BASE_SPEED);
        const nextAbsSpeed = Math.min(
          CONFIG.PLAYER_MAX_SPEED,
          currentAbsSpeed + CONFIG.PLAYER_ACCEL * dt
        );
        this.vx = targetDir * nextAbsSpeed;
      }
    } else {
      if (Math.abs(this.vx) <= CONFIG.PLAYER_DECEL * dt) {
        this.vx = 0;
      } else {
        this.vx -= Math.sign(this.vx) * CONFIG.PLAYER_DECEL * dt;
      }
    }

    const extraSpeed = Math.max(0, Math.abs(this.vx) - CONFIG.PLAYER_BASE_SPEED);
    const maxExtra = CONFIG.PLAYER_MAX_SPEED - CONFIG.PLAYER_BASE_SPEED;
    this.speedRatio = maxExtra > 0 ? Math.min(1, extraSpeed / maxExtra) : 0;

    // 2. Восстановление прыжков на земле
    if (this.isGrounded) {
      this.jumpsUsed = 0;
    }

    // 3. Обычный и двойной прыжок
    let jumpEvent = null;
    if (input.keys.jumpPressed) {
      if (this.isGrounded) {
        this.vy = CONFIG.JUMP_FORCE;
        this.isGrounded = false;
        this.jumpsUsed = 1;
        jumpEvent = 'jump';
      } else if (this.jumpsUsed < CONFIG.MAX_JUMPS) {
        this.vy = CONFIG.DOUBLE_JUMP_FORCE;
        this.jumpsUsed = this.jumpsUsed === 0 ? CONFIG.MAX_JUMPS : this.jumpsUsed + 1;
        jumpEvent = 'double_jump';
      }
    }

    // 4. Гравитация
    this.vy += CONFIG.GRAVITY * dt;

    return jumpEvent;
  }
}

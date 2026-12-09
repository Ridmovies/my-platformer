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
    this.facing = 1;
  }

  applyInput(dt, input) {
    if (input.keys.left && !input.keys.right) {
      this.vx = -CONFIG.PLAYER_SPEED;
      this.facing = -1;
    } else if (input.keys.right && !input.keys.left) {
      this.vx = CONFIG.PLAYER_SPEED;
      this.facing = 1;
    } else {
      this.vx = 0;
    }

    if (input.keys.jump && this.isGrounded) {
      this.vy = CONFIG.JUMP_FORCE;
      this.isGrounded = false;
    }

    this.vy += CONFIG.GRAVITY * dt;
  }
}

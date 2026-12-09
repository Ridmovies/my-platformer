import { CONFIG } from '../config.js';

export class Camera {
  constructor() {
    this.x = 0;
    this.y = 0;
    this.width = CONFIG.CANVAS_WIDTH;
    this.height = CONFIG.CANVAS_HEIGHT;
  }

  reset() {
    this.x = 0;
    this.y = 0;
  }

  // Мгновенная фокусировка камеры на цели (удобно при старте вертикальных уровней)
  snapTo(target, level) {
    const targetX = target.x + target.width / 2 - this.width * 0.35;
    const targetY = target.y + target.height / 2 - this.height / 2;

    const maxX = Math.max(0, level.width - this.width);
    const maxY = Math.max(0, level.height - this.height);

    this.x = Math.max(0, Math.min(targetX, maxX));
    this.y = Math.max(0, Math.min(targetY, maxY));
  }

  follow(target, level, dt) {
    const targetX = target.x + target.width / 2 - this.width * 0.35;
    const targetY = target.y + target.height / 2 - this.height / 2;

    const smoothness = 8;
    this.x += (targetX - this.x) * Math.min(1, smoothness * dt);
    this.y += (targetY - this.y) * Math.min(1, smoothness * dt);

    const maxX = Math.max(0, level.width - this.width);
    const maxY = Math.max(0, level.height - this.height);

    this.x = Math.max(0, Math.min(this.x, maxX));
    this.y = Math.max(0, Math.min(this.y, maxY));
  }
}

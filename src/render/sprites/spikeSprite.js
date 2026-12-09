import { CONFIG } from '../../config.js';

export function drawSpikeSprite(ctx, img, col, row, camera) {
  const ts = CONFIG.TILE_SIZE;
  const x = Math.round(col * ts - camera.x);
  const y = Math.round(row * ts - camera.y);

  ctx.drawImage(img, x, y, ts, ts);
}

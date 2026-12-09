import { CONFIG } from '../../config.js';

export function drawCoinSprite(ctx, img, col, row, camera) {
  const ts = CONFIG.TILE_SIZE;
  const x = Math.round(col * ts - camera.x);
  const y = Math.round(row * ts - camera.y);

  const floatOffset = Math.sin(performance.now() / 220 + col) * 2.5;
  const coinSize = 28;
  const offset = (ts - coinSize) / 2;

  ctx.drawImage(
    img,
    Math.round(x + offset),
    Math.round(y + offset + floatOffset),
    coinSize,
    coinSize
  );
}

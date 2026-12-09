export function drawEnemySprite(ctx, img, enemy, camera) {
  const screenX = Math.round(enemy.x - camera.x);
  const screenY = Math.round(enemy.y - camera.y);

  const drawWidth = 40;
  const drawHeight = 40;
  const centerX = screenX + enemy.width / 2;
  const bottomY = screenY + enemy.height;

  ctx.save();
  ctx.translate(centerX, bottomY);
  ctx.scale(enemy.direction, 1);

  ctx.drawImage(img, -drawWidth / 2, -drawHeight, drawWidth, drawHeight);
  ctx.restore();
}

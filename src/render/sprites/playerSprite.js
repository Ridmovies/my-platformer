export function drawPlayerSprite(ctx, img, player, camera) {
  const screenX = Math.round(player.x - camera.x);
  const screenY = Math.round(player.y - camera.y);

  const drawWidth = 48;
  const drawHeight = 48;
  const centerX = screenX + player.width / 2;
  const bottomY = screenY + player.height;

  ctx.save();

  if (player.invulnerableTimer > 0) {
    const blink = Math.floor(player.invulnerableTimer * 16) % 2 === 0;
    ctx.globalAlpha = blink ? 0.35 : 0.85;
  }

  let bobOffset = 0;
  if (player.isGrounded && Math.abs(player.vx) > 10) {
    bobOffset = Math.abs(Math.sin(performance.now() / 80)) * 3;
  }

  ctx.translate(centerX, bottomY - bobOffset);
  ctx.scale(player.facing, 1);

  ctx.drawImage(img, -drawWidth / 2, -drawHeight, drawWidth, drawHeight);

  ctx.restore();
}

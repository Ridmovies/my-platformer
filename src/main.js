import { CONFIG } from './config.js';
import { InputHandler } from './core/input.js';
import { Player } from './entities/player.js';
import { PhysicsEngine } from './entities/physics.js';
import { LEVEL_1_ASCII } from './levels/level1.js';
import { AsciiLoader } from './levels/asciiLoader.js';
import { PrimitiveRenderer } from './render/primitiveRenderer.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

canvas.width = CONFIG.CANVAS_WIDTH;
canvas.height = CONFIG.CANVAS_HEIGHT;

const input = new InputHandler(canvas);
const renderer = new PrimitiveRenderer(ctx);

let level = null;
let player = null;
let score = 0;

function startLevel() {
  level = AsciiLoader.load(LEVEL_1_ASCII);
  player = new Player(level.spawn.x, level.spawn.y);
  score = 0;
}

let lastTime = 0;

function update(dt) {
  player.applyInput(dt, input);
  const result = PhysicsEngine.updatePlayer(player, level, dt);

  score += result.coinsCollected;

  if (result.status === 'dead') {
    startLevel(); // Мгновенный рестарт при касании шипа
  } else if (result.status === 'win') {
    alert(`Уровень пройден! Собрано монет: ${score}`);
    input.keys.left = false;
    input.keys.right = false;
    input.keys.jump = false;
    startLevel();
  }
}

function render() {
  renderer.clear();
  renderer.drawDebugGrid();
  renderer.drawLevel(level);
  renderer.drawPlayer(player);
  renderer.drawUI(score);
}

function gameLoop(timestamp) {
  const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
  lastTime = timestamp;

  update(dt);
  render();

  requestAnimationFrame(gameLoop);
}

// Старт игры
startLevel();
requestAnimationFrame((timestamp) => {
  lastTime = timestamp;
  gameLoop(timestamp);
});

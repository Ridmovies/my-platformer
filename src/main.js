import { CONFIG } from './config.js';
import { InputHandler } from './core/input.js';
import { Camera } from './core/camera.js';
import { Player } from './entities/player.js';
import { Enemy } from './entities/enemy.js';
import { PhysicsEngine } from './entities/physics.js';
import { LEVEL_1_ASCII } from './levels/level1.js';
import { LEVEL_2_ASCII } from './levels/level2.js';
import { LEVEL_3_ASCII } from './levels/level3.js';
import { LEVEL_4_ASCII } from './levels/level4.js';
import { LEVEL_5_ASCII } from './levels/level5.js';
import { AsciiLoader } from './levels/asciiLoader.js';
import { PrimitiveRenderer } from './render/primitiveRenderer.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const levelMenu = document.getElementById('levelMenu');
const levelButtons = document.getElementById('levelButtons');
const menuBtn = document.getElementById('menuBtn');

canvas.width = CONFIG.CANVAS_WIDTH;
canvas.height = CONFIG.CANVAS_HEIGHT;

const input = new InputHandler(canvas);
const camera = new Camera();
const renderer = new PrimitiveRenderer(ctx);

// Каталог уровней с названиями для меню
const LEVELS = [
  { name: 'Уровень 1: Обучение', data: LEVEL_1_ASCII },
  { name: 'Уровень 2: Прыжки', data: LEVEL_2_ASCII },
  { name: 'Уровень 3: Враги', data: LEVEL_3_ASCII },
  { name: 'Уровень 4: Скорость', data: LEVEL_4_ASCII },
  { name: 'Уровень 5: Башня вверх', data: LEVEL_5_ASCII }, 
];

let currentLevelIndex = 0;
let level = null;
let player = null;
let enemies = [];
let score = 0;
let isPlaying = false;

// Генерируем кнопки выбора уровня на стартовом экране
function initMenu() {
  levelButtons.innerHTML = '';
  LEVELS.forEach((lvl, index) => {
    const btn = document.createElement('button');
    btn.className = 'level-btn';
    btn.textContent = lvl.name;
    btn.addEventListener('click', () => {
      score = 0;
      startLevel(index);
    });
    levelButtons.appendChild(btn);
  });

  menuBtn.addEventListener('click', showMenu);
}

function showMenu() {
  isPlaying = false;
  levelMenu.classList.remove('hidden');
  menuBtn.classList.add('hidden');
}

function startLevel(index) {
  currentLevelIndex = index;
  level = AsciiLoader.load(LEVELS[currentLevelIndex].data);
  player = new Player(level.spawn.x, level.spawn.y);
  enemies = level.enemySpawns.map((pos) => new Enemy(pos.x, pos.y));

  camera.snapTo(player, level)
  isPlaying = true;
  levelMenu.classList.add('hidden');
  menuBtn.classList.remove('hidden');
}

let lastTime = 0;

function update(dt) {
  if (!isPlaying) return;

  player.applyInput(dt, input);
  input.consumeFrameInputs();

  for (const enemy of enemies) {
    enemy.update(dt, level);
  }

  const result = PhysicsEngine.updatePlayer(player, level, enemies, dt);
  score += result.coinsCollected;

  camera.follow(player, level, dt);

  if (result.status === 'dead') {
    startLevel(currentLevelIndex);
  } else if (result.status === 'win') {
    input.keys.left = false;
    input.keys.right = false;
    input.keys.jump = false;

    if (currentLevelIndex + 1 < LEVELS.length) {
      alert(`${LEVELS[currentLevelIndex].name} пройден!`);
      startLevel(currentLevelIndex + 1);
    } else {
      alert(`Все уровни пройдены! Итого монет: ${score}`);
      showMenu();
    }
  }
}

function render() {
  renderer.clear();
  if (!level) return;

  renderer.drawDebugGrid(camera);
  renderer.drawLevel(level, camera);
  renderer.drawEnemies(enemies, camera);
  renderer.drawPlayer(player, camera);
  renderer.drawUI(score, currentLevelIndex + 1, player.speedRatio);
}

function gameLoop(timestamp) {
  const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
  lastTime = timestamp;

  update(dt);
  render();

  requestAnimationFrame(gameLoop);
}

initMenu();
requestAnimationFrame((timestamp) => {
  lastTime = timestamp;
  gameLoop(timestamp);
});

import { CONFIG } from './config.js';
import { InputHandler } from './core/input.js';
import { Camera } from './core/camera.js';
import { SoundManager } from './core/soundManager.js';
import { Player } from './entities/player.js';
import { Enemy } from './entities/enemy.js';
import { PhysicsEngine } from './entities/physics.js';
import { AsciiLoader } from './levels/asciiLoader.js';
import { PrimitiveRenderer } from './render/primitiveRenderer.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Элементы стартового меню
const levelMenu = document.getElementById('levelMenu');
const levelInput = document.getElementById('levelInput');
const startLevelBtn = document.getElementById('startLevelBtn');
const levelError = document.getElementById('levelError');

// Элементы верхней панели HUD и мобильного управления
const hud = document.getElementById('hud');
const hudTitle = document.getElementById('hudTitle');
const hudDifficulty = document.getElementById('hudDifficulty');
const hudLives = document.getElementById('hudLives');
const hudScore = document.getElementById('hudScore');
const hudSpeedFill = document.getElementById('hudSpeedFill');
const hudDesc = document.getElementById('hudDesc');
const soundBtn = document.getElementById('soundBtn');
const menuBtn = document.getElementById('menuBtn');
const fullscreenBtn = document.getElementById('fullscreenBtn');
const touchControls = document.getElementById('touchControls');

canvas.width = CONFIG.CANVAS_WIDTH;
canvas.height = CONFIG.CANVAS_HEIGHT;

const input = new InputHandler();
const camera = new Camera();
const sound = new SoundManager();
const renderer = new PrimitiveRenderer(ctx);

let currentLevelNumber = 1;
let level = null;
let player = null;
let enemies = [];
let score = 0;
let isPlaying = false;

function initMenu() {
  const tryStartFromInput = async () => {
    const num = parseInt(levelInput.value, 10);
    if (isNaN(num) || num < 1) {
      showError('Такого уровня нет');
      return;
    }

    const success = await startLevel(num);
    if (!success) {
      showError('Такого уровня нет');
    }
  };

  startLevelBtn.addEventListener('click', tryStartFromInput);

  levelInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      tryStartFromInput();
    }
  });

  levelInput.addEventListener('input', () => {
    levelError.classList.add('hidden');
  });

  soundBtn.addEventListener('click', () => {
    const muted = sound.toggleMute();
    soundBtn.textContent = muted ? '🔇' : '🔊';
  });

  menuBtn.addEventListener('click', showMenu);

  // Полноэкранный режим для мобильных браузеров (убирает адресную строку)
  fullscreenBtn.addEventListener('click', () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.();
    }
  });
}

function showError(message) {
  levelError.textContent = message;
  levelError.classList.remove('hidden');
}

function showMenu() {
  isPlaying = false;
  levelError.classList.add('hidden');
  levelMenu.classList.remove('hidden');
  hud.classList.add('hidden');
  touchControls.classList.add('hidden');
  levelInput.focus();
}

function updateHUD() {
  hudLives.textContent = `❤ ${player ? player.lives : 1}`;
  hudScore.textContent = score;
  const percent = Math.round((player ? player.speedRatio : 0) * 100);
  hudSpeedFill.style.width = `${percent}%`;

  if (percent >= 95) {
    hudSpeedFill.classList.add('max-speed');
  } else {
    hudSpeedFill.classList.remove('max-speed');
  }
}

async function startLevel(number) {
  const loadedLevel = await AsciiLoader.loadByNumber(number);
  if (!loadedLevel) {
    return false;
  }

  currentLevelNumber = number;
  level = loadedLevel;
  player = new Player(level.spawn.x, level.spawn.y);
  enemies = level.enemySpawns.map((pos) => new Enemy(pos.x, pos.y));

  hudTitle.textContent = level.title;
  hudDesc.textContent = level.description;

  if (level.difficulty) {
    hudDifficulty.textContent = level.difficulty;
    hudDifficulty.className = 'difficulty-badge';

    const diffLower = level.difficulty.toLowerCase();
    if (diffLower.includes('лёгк') || diffLower.includes('легк') || diffLower.includes('easy')) {
      hudDifficulty.classList.add('easy');
    } else if (diffLower.includes('средн') || diffLower.includes('medium')) {
      hudDifficulty.classList.add('medium');
    } else if (diffLower.includes('сложн') || diffLower.includes('хард') || diffLower.includes('hard')) {
      hudDifficulty.classList.add('hard');
    }
  } else {
    hudDifficulty.classList.add('hidden');
  }

  updateHUD();

  camera.snapTo(player, level);
  isPlaying = true;
  levelError.classList.add('hidden');
  levelMenu.classList.add('hidden');
  hud.classList.remove('hidden');
  touchControls.classList.remove('hidden');
  return true;
}

let lastTime = 0;

async function update(dt) {
  if (!isPlaying) return;

  const jumpEvent = player.applyInput(dt, input);
  if (jumpEvent) {
    sound.play(jumpEvent);
  }
  input.consumeFrameInputs();

  for (const enemy of enemies) {
    enemy.update(dt, level);
  }

  const result = PhysicsEngine.updatePlayer(player, level, enemies, dt);

  if (result.coinsCollected > 0) {
    score += result.coinsCollected;
    sound.play('coin');
  }

  if (result.heartCollected) {
    sound.play('heart');
  }

  if (result.hurt && result.status !== 'dead') {
    sound.play('hurt');
  }

  updateHUD();
  camera.follow(player, level, dt);

  if (result.status === 'dead') {
    sound.play('dead');
    await startLevel(currentLevelNumber);
  } else if (result.status === 'win') {
    sound.play('win');
    isPlaying = false;
    input.keys.left = false;
    input.keys.right = false;
    input.keys.jump = false;

    const finishedTitle = level.title;
    const nextNumber = currentLevelNumber + 1;
    const hasNext = await startLevel(nextNumber);

    if (hasNext) {
      alert(`${finishedTitle} пройден! Переходим на уровень ${nextNumber}.`);
    } else {
      alert(`Поздравляем! «${finishedTitle}» пройден! Итого монет: ${score}`);
      score = 0;
      levelInput.value = 1;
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

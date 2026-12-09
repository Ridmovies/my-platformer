export const CONFIG = {
  CANVAS_WIDTH: 800,
  CANVAS_HEIGHT: 450,
  TILE_SIZE: 40,

  // Физика
  GRAVITY: 1500,
  PLAYER_BASE_SPEED: 240,
  PLAYER_MAX_SPEED: 480,
  PLAYER_ACCEL: 220,
  PLAYER_DECEL: 1400,
  JUMP_FORCE: -620,
  DOUBLE_JUMP_FORCE: -540,
  MAX_JUMPS: 2,

  PLAYER: {
    WIDTH: 32,
    HEIGHT: 36,
    START_X: 100,
    START_Y: 300,
    INITIAL_LIVES: 1,       // Сколько жизней на старте уровня
    INVULNERABLE_TIME: 1.5, // Секунд неуязвимости после получения урона
  },

  ENEMY: {
    WIDTH: 32,
    HEIGHT: 32,
    SPEED: 110,
  },

  TILES: {
    EMPTY: 0,
    BLOCK: 1,
    SPIKE: 2,
    COIN: 4,
    HEART: 5, // Дополнительная жизнь
    FINISH: 9,
  },

  ASCII_MAP: {
    '.': 0, // Воздух
    '#': 1, // Твёрдый блок / земля
    '^': 2, // Шип
    '*': 4, // Монетка
    'H': 5, // Сердечко (+1 жизнь)
    'F': 9, // Финиш
  },

  COLORS: {
    BACKGROUND: '#1e1e2e',
    GRID: 'rgba(255, 255, 255, 0.05)',
    PLAYER: '#f38ba8',
    PLAYER_SPRINT: '#f9e2af',
    PLAYER_EYE: '#11111b',
    ENEMY: '#fab387',
    ENEMY_EYE: '#11111b',
    BLOCK: '#6c7086',
    BLOCK_BORDER: '#9399b2',
    SPIKE: '#f38ba8',
    COIN: '#f9e2af',
    HEART: '#ff5577', // Ярко-красный для дополнительной жизни
    FINISH: '#a6e3a1',
  },
};

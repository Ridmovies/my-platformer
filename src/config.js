export const CONFIG = {
  CANVAS_WIDTH: 800,
  CANVAS_HEIGHT: 450,
  TILE_SIZE: 40,

  // Физика
  GRAVITY: 1500,
  PLAYER_SPEED: 300,
  JUMP_FORCE: -620,

  PLAYER: {
    WIDTH: 32,
    HEIGHT: 36,
    START_X: 100,
    START_Y: 300,
  },

  // Единый внутренний словарь ID тайлов (общий для ASCII и будущего Tiled)
  TILES: {
    EMPTY: 0,
    BLOCK: 1,
    SPIKE: 2,
    COIN: 4,
    FINISH: 9,
  },

  // Соответствие символов ASCII-карты внутренним ID
  ASCII_MAP: {
    '.': 0, // Воздух
    '#': 1, // Твёрдый блок / земля
    '^': 2, // Шип (рестарт при касании)
    '*': 4, // Монетка
    'F': 9, // Финиш
  },

  // Цвета для прототипа (greyboxing)
  COLORS: {
    BACKGROUND: '#1e1e2e',
    GRID: 'rgba(255, 255, 255, 0.05)',
    PLAYER: '#f38ba8',
    PLAYER_EYE: '#11111b',
    BLOCK: '#6c7086',
    BLOCK_BORDER: '#9399b2',
    SPIKE: '#f38ba8',
    COIN: '#f9e2af',
    FINISH: '#a6e3a1',
  },
};

import { CONFIG } from '../config.js';

export class AsciiLoader {
  static load(asciiRows) {
    const grid = [];
    const enemySpawns = [];
    let spawn = { x: CONFIG.PLAYER.START_X, y: CONFIG.PLAYER.START_Y };

    for (let row = 0; row < asciiRows.length; row++) {
      const line = asciiRows[row];
      const gridRow = [];

      for (let col = 0; col < line.length; col++) {
        const char = line[col];

        // Точка спавна игрока
        if (char === 'P') {
          spawn = {
            x: col * CONFIG.TILE_SIZE + (CONFIG.TILE_SIZE - CONFIG.PLAYER.WIDTH) / 2,
            y: row * CONFIG.TILE_SIZE + (CONFIG.TILE_SIZE - CONFIG.PLAYER.HEIGHT),
          };
          gridRow.push(CONFIG.TILES.EMPTY);
          continue;
        }

        // Точка спавна врага
        if (char === 'E') {
          enemySpawns.push({
            x: col * CONFIG.TILE_SIZE + (CONFIG.TILE_SIZE - CONFIG.ENEMY.WIDTH) / 2,
            y: row * CONFIG.TILE_SIZE + (CONFIG.TILE_SIZE - CONFIG.ENEMY.HEIGHT),
          });
          gridRow.push(CONFIG.TILES.EMPTY);
          continue;
        }

        const tileId = CONFIG.ASCII_MAP[char] ?? CONFIG.TILES.EMPTY;
        gridRow.push(tileId);
      }

      grid.push(gridRow);
    }

    const rows = grid.length;
    const cols = rows > 0 ? grid[0].length : 0;

    return {
      grid,
      rows,
      cols,
      width: cols * CONFIG.TILE_SIZE,
      height: rows * CONFIG.TILE_SIZE,
      spawn,
      enemySpawns,
    };
  }
}

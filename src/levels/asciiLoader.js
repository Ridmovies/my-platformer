import { CONFIG } from '../config.js';

export class AsciiLoader {
  // Загружает ./levels/level{number}.txt; возвращает null, если файл не найден
  static async loadByNumber(number) {
    const url = `./levels/level${number}.txt`;
    try {
      const response = await fetch(url, { cache: 'no-store' });
      if (!response.ok) {
        return null;
      }

      const rawText = await response.text();
      const lines = rawText
        .replace(/\r/g, '')
        .split('\n')
        .map((line) => line.trimEnd())
        .filter((line) => line.length > 0);

      if (lines.length === 0) {
        return null;
      }

      const meta = {
        title: `Уровень ${number}`,
        description: '',
        difficulty: '',
      };

      const mapRows = [];

      // Отделяем строки с метаданными (TITLE:, DESC:, DIFFICULTY:) от самой карты
      for (const line of lines) {
        if (line.startsWith('TITLE:')) {
          meta.title = line.replace('TITLE:', '').trim() || meta.title;
        } else if (line.startsWith('DESC:')) {
          meta.description = line.replace('DESC:', '').trim();
        } else if (line.startsWith('DIFFICULTY:')) {
          meta.difficulty = line.replace('DIFFICULTY:', '').trim();
        } else {
          mapRows.push(line);
        }
      }

      if (mapRows.length === 0) {
        return null;
      }

      return this.load(mapRows, meta);
    } catch {
      return null;
    }
  }

  // Превращает строки ASCII-карты и метаданные в готовый объект уровня
  static load(asciiRows, meta = { title: 'Уровень', description: '' }) {
    const grid = [];
    const enemySpawns = [];
    let spawn = { x: CONFIG.PLAYER.START_X, y: CONFIG.PLAYER.START_Y };

    for (let row = 0; row < asciiRows.length; row++) {
      const line = asciiRows[row];
      const gridRow = [];

      for (let col = 0; col < line.length; col++) {
        const char = line[col];

        if (char === 'P') {
          spawn = {
            x: col * CONFIG.TILE_SIZE + (CONFIG.TILE_SIZE - CONFIG.PLAYER.WIDTH) / 2,
            y: row * CONFIG.TILE_SIZE + (CONFIG.TILE_SIZE - CONFIG.PLAYER.HEIGHT),
          };
          gridRow.push(CONFIG.TILES.EMPTY);
          continue;
        }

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
      title: meta.title,
      description: meta.description,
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

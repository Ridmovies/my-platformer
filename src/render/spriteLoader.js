export class SpriteLoader {
  constructor() {
    this.items = new Map();
  }

  load(key, src) {
    const img = new Image();
    const entry = { img, loaded: false };

    img.onload = () => {
      entry.loaded = true;
    };

    img.onerror = () => {
      entry.loaded = false;
    };

    img.src = src;
    this.items.set(key, entry);
  }

  get(key) {
    const entry = this.items.get(key);
    return entry && entry.loaded ? entry.img : null;
  }
}

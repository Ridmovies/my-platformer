export class InputHandler {
  constructor(canvas) {
    this.canvas = canvas;

    // Единое состояние управления для всей игры
    this.keys = {
      left: false,
      right: false,
      jump: false,
    };

    // Отслеживаем активные касания на телефоне
    this.activeTouches = new Map();

    this.#bindKeyboard();
    this.#bindTouch();
  }

  #bindKeyboard() {
    window.addEventListener('keydown', (e) => {
      switch (e.code) {
        case 'ArrowLeft':
        case 'KeyA':
          this.keys.left = true;
          break;
        case 'ArrowRight':
        case 'KeyD':
          this.keys.right = true;
          break;
        case 'ArrowUp':
        case 'KeyW':
        case 'Space':
          this.keys.jump = true;
          break;
      }
    });

    window.addEventListener('keyup', (e) => {
      switch (e.code) {
        case 'ArrowLeft':
        case 'KeyA':
          this.keys.left = false;
          break;
        case 'ArrowRight':
        case 'KeyD':
          this.keys.right = false;
          break;
        case 'ArrowUp':
        case 'KeyW':
        case 'Space':
          this.keys.jump = false;
          break;
      }
    });
  }

  #bindTouch() {
    const updateTouches = (e) => {
      e.preventDefault();
      this.activeTouches.clear();

      for (let i = 0; i < e.touches.length; i++) {
        const touch = e.touches[i];
        this.activeTouches.set(touch.identifier, {
          x: touch.clientX,
          y: touch.clientY,
        });
      }

      this.#recalculateTouchState();
    };

    this.canvas.addEventListener('touchstart', updateTouches, { passive: false });
    this.canvas.addEventListener('touchmove', updateTouches, { passive: false });
    this.canvas.addEventListener('touchend', updateTouches, { passive: false });
    this.canvas.addEventListener('touchcancel', updateTouches, { passive: false });
  }

  #recalculateTouchState() {
    let left = false;
    let right = false;
    let jump = false;

    const screenWidth = window.innerWidth;

    for (const touch of this.activeTouches.values()) {
      // Левая половина экрана: 0..25% — влево, 25%..50% — вправо
      if (touch.x < screenWidth * 0.25) {
        left = true;
      } else if (touch.x < screenWidth * 0.5) {
        right = true;
      } else {
        // Правая половина экрана — прыжок
        jump = true;
      }
    }

    this.keys.left = left;
    this.keys.right = right;
    this.keys.jump = jump;
  }
}

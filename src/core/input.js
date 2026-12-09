export class InputHandler {
  constructor() {
    this.keys = {
      left: false,
      right: false,
      jump: false,
      jumpPressed: false,
    };

    this.btnLeft = document.getElementById('btnLeft');
    this.btnRight = document.getElementById('btnRight');
    this.btnJump = document.getElementById('btnJump');

    this.#bindKeyboard();
    this.#bindTouch();
  }

  consumeFrameInputs() {
    this.keys.jumpPressed = false;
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
          if (!this.keys.jump && !e.repeat) {
            this.keys.jumpPressed = true;
          }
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
    const updateFromTouches = (e) => {
      // Не перехватываем клики по полям ввода и кнопкам меню
      if (e.target.closest('#levelMenu') || e.target.closest('#hud')) {
        return;
      }

      e.preventDefault();

      let left = false;
      let right = false;
      let jump = false;

      const leftRect = this.btnLeft?.getBoundingClientRect();
      const rightRect = this.btnRight?.getBoundingClientRect();
      const jumpRect = this.btnJump?.getBoundingClientRect();

      for (let i = 0; i < e.touches.length; i++) {
        const t = e.touches[i];
        const x = t.clientX;
        const y = t.clientY;

        // Проверяем попадание в кнопки с запасом 15px вокруг каждой кнопки
        const pad = 15;
        if (leftRect && this.#isInside(x, y, leftRect, pad)) {
          left = true;
        } else if (rightRect && this.#isInside(x, y, rightRect, pad)) {
          right = true;
        } else if (jumpRect && this.#isInside(x, y, jumpRect, pad)) {
          jump = true;
        } else {
          // Если нажали мимо кнопок (в любом месте экрана): левая половина — шаг, правая — прыжок
          if (x < window.innerWidth * 0.25) left = true;
          else if (x < window.innerWidth * 0.5) right = true;
          else jump = true;
        }
      }

      if (jump && !this.keys.jump) {
        this.keys.jumpPressed = true;
      }

      this.keys.left = left;
      this.keys.right = right;
      this.keys.jump = jump;

      // Подсвечиваем нажатые кнопки
      this.btnLeft?.classList.toggle('active', left);
      this.btnRight?.classList.toggle('active', right);
      this.btnJump?.classList.toggle('active', jump);
    };

    document.addEventListener('touchstart', updateFromTouches, { passive: false });
    document.addEventListener('touchmove', updateFromTouches, { passive: false });
    document.addEventListener('touchend', updateFromTouches, { passive: false });
    document.addEventListener('touchcancel', updateFromTouches, { passive: false });
  }

  #isInside(x, y, rect, pad) {
    return (
      x >= rect.left - pad &&
      x <= rect.right + pad &&
      y >= rect.top - pad &&
      y <= rect.bottom + pad
    );
  }
}

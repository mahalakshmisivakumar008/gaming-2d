export class InputManager {
  constructor(canvas) {
    this.keysDown = new Set();
    this.keysPressed = new Set();
    this.pointer = { x: 0, y: 0 };
    this.pointerPressed = false;

    window.addEventListener("keydown", (event) => {
      const key = this.normalizeKey(event.key);
      if (this.isGameKey(key)) event.preventDefault();
      if (!event.repeat) this.keysPressed.add(key);
      this.keysDown.add(key);
    });

    window.addEventListener("keyup", (event) => {
      this.keysDown.delete(this.normalizeKey(event.key));
    });

    window.addEventListener("blur", () => {
      this.keysDown.clear();
      this.keysPressed.clear();
    });

    canvas.addEventListener("pointermove", (event) => this.updatePointer(event, canvas));
    canvas.addEventListener("pointerdown", (event) => {
      this.updatePointer(event, canvas);
      this.pointerPressed = true;
      canvas.focus();
    });
  }

  normalizeKey(key) {
    return key.length === 1 ? key.toLowerCase() : key;
  }

  isGameKey(key) {
    return ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(key)
      || ["w", "a", "s", "d"].includes(key);
  }

  updatePointer(event, canvas) {
    const bounds = canvas.getBoundingClientRect();
    this.pointer.x = ((event.clientX - bounds.left) / bounds.width) * 1000;
    this.pointer.y = ((event.clientY - bounds.top) / bounds.height) * 600;
  }

  isDown(...keys) {
    return keys.some((key) => this.keysDown.has(key));
  }

  wasPressed(...keys) {
    return keys.some((key) => this.keysPressed.has(key));
  }

  wasPointerPressed() {
    return this.pointerPressed;
  }

  endFrame() {
    this.keysPressed.clear();
    this.pointerPressed = false;
  }
}

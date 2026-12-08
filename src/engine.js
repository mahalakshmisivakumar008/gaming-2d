import { InputManager } from "./input.js";

export const GAME_WIDTH = 1000;
export const GAME_HEIGHT = 600;

export class GameEngine {
  constructor(canvas, game) {
    this.canvas = canvas;
    this.context = canvas.getContext("2d", { alpha: false });
    if (!this.context) throw new Error("This browser could not create a 2D canvas context.");

    this.game = game;
    this.input = new InputManager(canvas);
    this.game.attachInput(this.input);
    this.lastTime = 0;
    this.accumulator = 0;
    this.step = 1 / 60;
    this.running = false;
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(canvas);
    window.addEventListener("resize", () => this.resize());
    document.addEventListener("visibilitychange", () => {
      this.lastTime = 0;
      this.accumulator = 0;
    });
    this.resize();
  }

  async start() {
    if (this.running) return;
    this.running = true;
    try {
      await this.game.load();
    } catch (error) {
      this.running = false;
      throw error;
    }
    requestAnimationFrame((time) => this.frame(time));
  }

  resize() {
    const bounds = this.canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(bounds.width * pixelRatio);
    this.canvas.height = Math.round(bounds.height * pixelRatio);
    this.context.setTransform(
      (this.canvas.width / GAME_WIDTH), 0,
      0, (this.canvas.height / GAME_HEIGHT), 0, 0,
    );
    this.game.render(this.context, 0);
  }

  frame(time) {
    if (!this.running) return;
    if (!this.lastTime) this.lastTime = time;
    const elapsed = Math.min((time - this.lastTime) / 1000, 0.1);
    this.lastTime = time;
    this.accumulator += elapsed;

    while (this.accumulator >= this.step) {
      this.game.update(this.step);
      this.input.endFrame();
      this.accumulator -= this.step;
    }

    this.game.render(this.context, this.accumulator / this.step);
    requestAnimationFrame((nextTime) => this.frame(nextTime));
  }
}

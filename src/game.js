import { GAME_HEIGHT, GAME_WIDTH } from "./engine.js";
import { closestTrackPoint, createTrack, LEVELS } from "./levels.js";

const ROAD_HALF_WIDTH = 72;
const MAX_SPEED = 285;

export class Game {
  constructor(renderer, assets) {
    this.renderer = renderer;
    this.assets = assets;
    this.input = null;
    this.state = "loading";
    this.selectedLevel = 0;
    this.levelIndex = 0;
    this.level = LEVELS[0];
    this.track = createTrack(this.level);
    this.player = null;
    this.rivals = [];
    this.laps = 0;
    this.lastTrackIndex = 0;
    this.elapsed = 0;
  }

  attachInput(input) {
    this.input = input;
  }

  async load() {
    await this.assets.load();
    this.state = "title";
  }

  startLevel(levelIndex) {
    this.levelIndex = levelIndex;
    this.selectedLevel = levelIndex;
    this.level = LEVELS[levelIndex];
    this.track = createTrack(this.level);
    this.laps = 0;
    this.elapsed = 0;
    this.setupRace();
    this.state = "playing";
  }

  setupRace() {
    const startIndex = Math.floor(this.track.length * 0.055);
    const start = this.track[startIndex];
    const ahead = this.track[(startIndex + 1) % this.track.length];
    const angle = Math.atan2(ahead.y - start.y, ahead.x - start.x);
    this.player = { x: start.x, y: start.y, angle, speed: 0, color: "#f5f8fa" };
    this.lastTrackIndex = closestTrackPoint(start.x, start.y, this.track).index;
    this.rivals = [
      { progress: 0.36, speed: 0.045, color: "#ff665f", offset: 0 },
      { progress: 0.68, speed: 0.038, color: "#f5b948", offset: 0 },
    ];
  }

  update(dt) {
    if (!this.input) return;

    if (this.state === "title") {
      if (this.input.wasPressed("ArrowLeft", "a")) {
        this.selectedLevel = (this.selectedLevel - 1 + LEVELS.length) % LEVELS.length;
      }
      if (this.input.wasPressed("ArrowRight", "d")) {
        this.selectedLevel = (this.selectedLevel + 1) % LEVELS.length;
      }
      if (this.input.wasPressed("Enter", " ")) this.startLevel(this.selectedLevel);
      if (this.input.wasPointerPressed()) {
        if (this.isPointInRect(this.input.pointer, 390, 385, 220, 58)) {
          this.startLevel(this.selectedLevel);
        }
        this.changeSelectedLevelByPointer();
      }
      return;
    }

    if (this.state === "playing") {
      if (this.input.wasPressed("Escape", "p")) {
        this.state = "paused";
        return;
      }
      if (this.input.wasPressed("r")) {
        this.startLevel(this.levelIndex);
        return;
      }
      this.updateRace(dt);
      return;
    }

    if (this.state === "paused") {
      if (this.input.wasPressed("Escape", "p", "Enter", " ")) this.state = "playing";
      if (this.input.wasPressed("r")) this.startLevel(this.levelIndex);
      return;
    }

    if (this.state === "levelComplete") {
      if (this.input.wasPressed("Enter", " ")) this.advanceLevel();
      if (this.input.wasPointerPressed() && this.isPointInRect(this.input.pointer, 390, 385, 220, 58)) {
        this.advanceLevel();
      }
      return;
    }

    if (this.state === "gameComplete") {
      if (this.input.wasPressed("Enter", " ")) this.returnToTitle();
      if (this.input.wasPointerPressed() && this.isPointInRect(this.input.pointer, 390, 385, 220, 58)) {
        this.returnToTitle();
      }
    }
  }

  updateRace(dt) {
    this.elapsed += dt;
    const accelerating = this.input.isDown("ArrowUp", "w");
    const braking = this.input.isDown("ArrowDown", "s");
    const steering = Number(this.input.isDown("ArrowRight", "d"))
      - Number(this.input.isDown("ArrowLeft", "a"));

    if (accelerating) this.player.speed += 310 * dt;
    else if (braking) this.player.speed -= 400 * dt;
    else this.player.speed *= Math.exp(-0.7 * dt);
    this.player.speed = Math.max(-85, Math.min(MAX_SPEED, this.player.speed));

    const steeringScale = Math.min(Math.abs(this.player.speed) / 55, 1);
    this.player.angle += steering * 2.45 * steeringScale
      * Math.sign(this.player.speed || 1) * dt;
    this.player.x += Math.cos(this.player.angle) * this.player.speed * dt;
    this.player.y += Math.sin(this.player.angle) * this.player.speed * dt;

    const nearest = closestTrackPoint(this.player.x, this.player.y, this.track);
    if (nearest.distance > ROAD_HALF_WIDTH - 18) this.player.speed *= Math.exp(-2.2 * dt);
    if (nearest.distance > ROAD_HALF_WIDTH + 35) this.player.speed *= Math.exp(-3.2 * dt);

    if (this.player.x < 20 || this.player.x > GAME_WIDTH - 20
      || this.player.y < 20 || this.player.y > GAME_HEIGHT - 20) {
      this.player.speed *= Math.exp(-4 * dt);
      this.player.x = Math.max(20, Math.min(GAME_WIDTH - 20, this.player.x));
      this.player.y = Math.max(20, Math.min(GAME_HEIGHT - 20, this.player.y));
    }

    if (this.lastTrackIndex > this.track.length * 0.78
      && nearest.index < this.track.length * 0.22) {
      this.laps += 1;
      if (this.laps >= this.level.lapsToWin) {
        this.state = this.levelIndex === LEVELS.length - 1 ? "gameComplete" : "levelComplete";
      }
    }
    this.lastTrackIndex = nearest.index;

    for (const rival of this.rivals) {
      rival.progress = (rival.progress + rival.speed * dt) % 1;
    }
  }

  advanceLevel() {
    this.startLevel(Math.min(this.levelIndex + 1, LEVELS.length - 1));
  }

  returnToTitle() {
    this.selectedLevel = 0;
    this.levelIndex = 0;
    this.level = LEVELS[0];
    this.track = createTrack(this.level);
    this.player = null;
    this.rivals = [];
    this.laps = 0;
    this.elapsed = 0;
    this.state = "title";
  }

  isPointInRect(point, x, y, width, height) {
    return point.x >= x && point.x <= x + width && point.y >= y && point.y <= y + height;
  }

  changeSelectedLevelByPointer() {
    const { x, y } = this.input.pointer;
    if (y >= 344 && y <= 378) {
      if (x >= 300 && x < 400) {
        this.selectedLevel = (this.selectedLevel - 1 + LEVELS.length) % LEVELS.length;
      } else if (x >= 600 && x <= 700) {
        this.selectedLevel = (this.selectedLevel + 1) % LEVELS.length;
      }
    }
  }

  render(context) {
    this.renderer.render(context, this);
  }
}

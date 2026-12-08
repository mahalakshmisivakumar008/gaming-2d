import { Assets } from "./src/assets.js";
import { Game } from "./src/game.js";
import { GameEngine } from "./src/engine.js";
import { Renderer } from "./src/renderer.js";

const canvas = document.querySelector("#game-canvas");

if (!(canvas instanceof HTMLCanvasElement)) {
  throw new Error("The game canvas could not be found.");
}

const assets = new Assets({ flag: "./assets/flag.svg" });
const renderer = new Renderer(canvas, assets);
const game = new Game(renderer, assets);
const engine = new GameEngine(canvas, game);

engine.start();

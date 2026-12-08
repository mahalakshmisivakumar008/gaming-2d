import { GAME_HEIGHT, GAME_WIDTH } from "./engine.js";
import { closestTrackPoint, LEVELS } from "./levels.js";

const ROAD_WIDTH = 144;

export class Renderer {
  constructor(canvas, assets) {
    this.canvas = canvas;
    this.assets = assets;
  }

  render(ctx, game) {
    this.drawBackground(ctx);
    this.drawTrack(ctx, game);
    this.drawRaceCars(ctx, game);
    this.drawHud(ctx, game);
    this.drawStateOverlay(ctx, game);
  }

  drawBackground(ctx) {
    ctx.fillStyle = "#18312d";
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    ctx.fillStyle = "rgba(132, 190, 126, 0.07)";
    for (let i = 0; i < 100; i += 1) {
      const x = (i * 193 + 47) % GAME_WIDTH;
      const y = (i * 127 + 31) % GAME_HEIGHT;
      ctx.beginPath();
      ctx.arc(x, y, 1.5 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = "rgba(199, 236, 190, 0.035)";
    ctx.lineWidth = 1;
    for (let x = 20; x < GAME_WIDTH; x += 50) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, GAME_HEIGHT);
      ctx.stroke();
    }
  }

  drawTrack(ctx, game) {
    const { track, level } = game;
    this.strokeTrack(ctx, track, "#101719", ROAD_WIDTH + 20);
    this.strokeTrack(ctx, track, "#4b5456", ROAD_WIDTH + 8);
    this.strokeTrack(ctx, track, "#30393b", ROAD_WIDTH);
    this.strokeTrack(ctx, track, "#586163", 2);

    ctx.save();
    ctx.setLineDash([17, 18]);
    ctx.lineDashOffset = -game.elapsed * 34;
    this.strokeTrack(ctx, track, "rgba(241, 238, 204, 0.42)", 2);
    ctx.restore();

    ctx.save();
    ctx.shadowColor = level.accent;
    ctx.shadowBlur = 12;
    this.strokeTrack(ctx, track, level.accent, 3);
    ctx.restore();

    this.drawFinishLine(ctx, track);
    this.drawTrackMarkers(ctx, track, level.accent);
  }

  strokeTrack(ctx, track, color, width) {
    ctx.beginPath();
    ctx.moveTo(track[0].x, track[0].y);
    for (let i = 1; i < track.length; i += 1) ctx.lineTo(track[i].x, track[i].y);
    ctx.closePath();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.stroke();
  }

  drawFinishLine(ctx, track) {
    const start = track[0];
    const next = track[1];
    const angle = Math.atan2(next.y - start.y, next.x - start.x);
    ctx.save();
    ctx.translate(start.x, start.y);
    ctx.rotate(angle);
    const columns = 12;
    const cellWidth = ROAD_WIDTH / columns;
    const cellHeight = 8;
    for (let row = 0; row < 2; row += 1) {
      for (let col = 0; col < columns; col += 1) {
        ctx.fillStyle = (row + col) % 2 === 0 ? "#f5f5ed" : "#182023";
        ctx.fillRect(-cellWidth * columns / 2 + col * cellWidth, -8 + row * cellHeight, cellWidth, cellHeight);
      }
    }
    ctx.restore();
  }

  drawTrackMarkers(ctx, track, accent) {
    for (let i = 14; i < track.length; i += 28) {
      const point = track[i];
      const next = track[(i + 1) % track.length];
      const angle = Math.atan2(next.y - point.y, next.x - point.x);
      ctx.save();
      ctx.translate(point.x, point.y);
      ctx.rotate(angle);
      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.35;
      ctx.fillRect(-3, -ROAD_WIDTH / 2 + 8, 6, 8);
      ctx.fillRect(-3, ROAD_WIDTH / 2 - 16, 6, 8);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  drawRaceCars(ctx, game) {
    for (const rival of game.rivals) {
      const index = Math.floor(rival.progress * game.track.length) % game.track.length;
      const point = game.track[index];
      const next = game.track[(index + 1) % game.track.length];
      const angle = Math.atan2(next.y - point.y, next.x - point.x);
      this.drawCar(ctx, point.x, point.y, angle, rival.color, 0.82);
    }
    if (game.player) {
      this.drawCar(ctx, game.player.x, game.player.y, game.player.angle, game.player.color, 1);
    }
  }

  drawCar(ctx, x, y, angle, color, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);

    ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
    this.roundRect(ctx, -17, -10, 39, 23, 7);
    ctx.fill();
    ctx.fillStyle = "#111719";
    this.roundRect(ctx, -12, -14, 11, 5, 2);
    ctx.fill();
    this.roundRect(ctx, 10, -14, 11, 5, 2);
    ctx.fill();
    this.roundRect(ctx, -12, 9, 11, 5, 2);
    ctx.fill();
    this.roundRect(ctx, 10, 9, 11, 5, 2);
    ctx.fill();

    ctx.fillStyle = color;
    this.roundRect(ctx, -19, -10, 38, 20, 7);
    ctx.fill();
    ctx.fillStyle = "rgba(255, 255, 255, 0.28)";
    this.roundRect(ctx, -12, -8, 18, 16, 5);
    ctx.fill();
    ctx.fillStyle = "#22373d";
    this.roundRect(ctx, -8, -6, 12, 12, 4);
    ctx.fill();
    ctx.fillStyle = "#f4f3d9";
    ctx.fillRect(15, -6, 3, 4);
    ctx.fillRect(15, 2, 3, 4);
    ctx.restore();
  }

  roundRect(ctx, x, y, width, height, radius) {
    const r = Math.min(radius, width / 2, height / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + width, y, x + width, y + height, r);
    ctx.arcTo(x + width, y + height, x, y + height, r);
    ctx.arcTo(x, y + height, x, y, r);
    ctx.arcTo(x, y, x + width, y, r);
    ctx.closePath();
  }

  drawHud(ctx, game) {
    this.panel(ctx, 22, 18, 360, 74);
    ctx.fillStyle = "#f2f5f3";
    ctx.font = "700 19px system-ui, sans-serif";
    ctx.fillText(game.level.name, 40, 48);
    ctx.fillStyle = "#a9b8b8";
    ctx.font = "600 10px system-ui, sans-serif";
    ctx.letterSpacing = "1.5px";
    ctx.fillText(`CIRCUIT ${String(game.levelIndex + 1).padStart(2, "0")}  /  04`, 40, 72);
    ctx.letterSpacing = "0px";

    this.panel(ctx, 785, 18, 193, 74);
    ctx.fillStyle = "#93a5a7";
    ctx.font = "700 10px system-ui, sans-serif";
    ctx.letterSpacing = "1.5px";
    ctx.fillText("LAP", 804, 42);
    ctx.fillText("SPEED", 891, 42);
    ctx.letterSpacing = "0px";
    ctx.fillStyle = "#f3f6f4";
    ctx.font = "750 20px system-ui, sans-serif";
    ctx.fillText(`${Math.min(game.laps + 1, game.level.lapsToWin)} / ${game.level.lapsToWin}`, 804, 70);
    const speed = game.player ? Math.round(Math.abs(game.player.speed) * 0.62) : 0;
    ctx.fillText(`${speed}`, 891, 70);
    ctx.fillStyle = "#99a9aa";
    ctx.font = "600 9px system-ui, sans-serif";
    ctx.fillText("KM/H", 941, 70);

    if (game.player && game.state === "playing") {
      const nearest = closestTrackPoint(game.player.x, game.player.y, game.track);
      const offRoad = nearest.distance > 58;
      ctx.fillStyle = offRoad ? "#ffb36b" : "#9badad";
      ctx.font = "650 10px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(offRoad ? "OFF TRACK  ·  EASE BACK ONTO THE ROAD" : "WASD / ARROWS  DRIVE     ·     P / ESC  PAUSE     ·     R  RESTART", 500, 575);
      ctx.textAlign = "left";
    }
  }

  panel(ctx, x, y, width, height) {
    ctx.fillStyle = "rgba(13, 21, 24, 0.82)";
    this.roundRect(ctx, x, y, width, height, 10);
    ctx.fill();
    ctx.strokeStyle = "rgba(218, 237, 233, 0.1)";
    ctx.lineWidth = 1;
    this.roundRect(ctx, x, y, width, height, 10);
    ctx.stroke();
  }

  drawStateOverlay(ctx, game) {
    if (game.state === "playing") return;
    ctx.fillStyle = "rgba(6, 12, 16, 0.57)";
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    const card = { x: 300, y: 125, width: 400, height: 360 };
    this.panel(ctx, card.x, card.y, card.width, card.height);
    ctx.strokeStyle = "rgba(223, 244, 238, 0.16)";
    this.roundRect(ctx, card.x, card.y, card.width, card.height, 14);
    ctx.stroke();

    if (game.state === "loading") this.drawMessage(ctx, "LOADING", "Preparing your circuits.", "PLEASE WAIT");
    else if (game.state === "title") this.drawTitle(ctx, game);
    else if (game.state === "paused") this.drawMessage(ctx, "PAUSED", "Take a breath. The track will wait.", "RESUME  ·  ENTER / P");
    else if (game.state === "levelComplete") {
      this.drawMessage(ctx, "CIRCUIT CLEARED", `${game.level.name} is in the books.`, "NEXT CIRCUIT  ·  ENTER");
    } else if (game.state === "gameComplete") {
      this.drawMessage(ctx, "CHAMPION!", "You conquered all four circuits.", "RACE AGAIN  ·  ENTER");
    }
  }

  drawTitle(ctx, game) {
    const level = LEVELS[game.selectedLevel];
    const flag = this.assets.image("flag");
    if (flag) ctx.drawImage(flag, 468, 150, 64, 42);
    ctx.fillStyle = "#f5f7f5";
    ctx.textAlign = "center";
    ctx.font = "800 27px system-ui, sans-serif";
    ctx.fillText("VELOCITY CIRCUIT", 500, 226);
    ctx.fillStyle = "#a4b5b4";
    ctx.font = "500 13px system-ui, sans-serif";
    ctx.fillText("Four tracks. One driver. Find your racing line.", 500, 252);

    ctx.fillStyle = level.accent;
    ctx.font = "750 11px system-ui, sans-serif";
    ctx.letterSpacing = "2px";
    ctx.fillText(`TRACK ${game.selectedLevel + 1} OF 4`, 500, 282);
    ctx.letterSpacing = "0px";
    ctx.fillStyle = "#edf2ef";
    ctx.font = "700 19px system-ui, sans-serif";
    ctx.fillText(level.name, 500, 309);
    ctx.fillStyle = "#9cadaa";
    ctx.font = "500 12px system-ui, sans-serif";
    ctx.fillText(level.subtitle, 500, 331);

    ctx.fillStyle = "rgba(230, 242, 238, 0.08)";
    this.roundRect(ctx, 300, 344, 100, 34, 8);
    ctx.fill();
    this.roundRect(ctx, 600, 344, 100, 34, 8);
    ctx.fill();
    ctx.fillStyle = "#dce8e3";
    ctx.font = "700 12px system-ui, sans-serif";
    ctx.fillText("‹ PREV", 350, 366);
    ctx.fillText("NEXT ›", 650, 366);

    ctx.fillStyle = level.accent;
    this.roundRect(ctx, 390, 388, 220, 54, 10);
    ctx.fill();
    ctx.fillStyle = "#10201e";
    ctx.font = "800 14px system-ui, sans-serif";
    ctx.letterSpacing = "1px";
    ctx.fillText("START RACE", 500, 421);
    ctx.letterSpacing = "0px";
    ctx.fillStyle = "#91a4a2";
    ctx.font = "500 10px system-ui, sans-serif";
    ctx.fillText("← / → SELECT TRACK     ENTER TO START", 500, 467);
    ctx.textAlign = "left";
  }

  drawMessage(ctx, title, subtitle, action) {
    ctx.textAlign = "center";
    ctx.fillStyle = "#55e0bc";
    ctx.font = "800 11px system-ui, sans-serif";
    ctx.letterSpacing = "2px";
    ctx.fillText("VELOCITY CIRCUIT", 500, 205);
    ctx.letterSpacing = "0px";
    ctx.fillStyle = "#f3f6f4";
    ctx.font = "800 28px system-ui, sans-serif";
    ctx.fillText(title, 500, 270);
    ctx.fillStyle = "#adbcba";
    ctx.font = "500 14px system-ui, sans-serif";
    ctx.fillText(subtitle, 500, 304);
    ctx.fillStyle = "#55e0bc";
    this.roundRect(ctx, 390, 385, 220, 58, 10);
    ctx.fill();
    ctx.fillStyle = "#10201e";
    ctx.font = "800 12px system-ui, sans-serif";
    ctx.letterSpacing = "0.5px";
    ctx.fillText(action, 500, 420);
    ctx.letterSpacing = "0px";
    ctx.fillStyle = "#8d9f9e";
    ctx.font = "500 10px system-ui, sans-serif";
    ctx.fillText("PRESS ENTER  ·  R TO RESTART", 500, 465);
    ctx.textAlign = "left";
  }
}

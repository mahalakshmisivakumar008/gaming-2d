const TRACK_SAMPLES_PER_SEGMENT = 24;

export const LEVELS = [
  {
    name: "Sunset Speedway",
    subtitle: "A fast, forgiving opener",
    accent: "#56e0bc",
    lapsToWin: 1,
    anchors: [
      [260, 145], [680, 145], [820, 205], [850, 330],
      [760, 440], [350, 470], [190, 405], [145, 280],
    ],
  },
  {
    name: "Harbor Run",
    subtitle: "Tight bends. Smooth hands.",
    accent: "#67b8ff",
    lapsToWin: 1,
    anchors: [
      [220, 150], [440, 145], [525, 205], [750, 190],
      [850, 265], [815, 355], [680, 390], [590, 330],
      [450, 455], [245, 450], [155, 365], [185, 275],
      [330, 290], [380, 225],
    ],
  },
  {
    name: "Canyon Switchback",
    subtitle: "A longer lap through the highlands",
    accent: "#ffb36b",
    lapsToWin: 2,
    anchors: [
      [245, 155], [665, 145], [835, 230], [750, 285],
      [840, 365], [700, 455], [520, 425], [430, 340],
      [275, 455], [155, 365], [250, 285], [160, 215],
    ],
  },
  {
    name: "Neon Grand Prix",
    subtitle: "Two laps. No room for mistakes.",
    accent: "#e693ff",
    lapsToWin: 2,
    anchors: [
      [230, 150], [700, 150], [850, 225], [800, 300],
      [850, 390], [690, 455], [570, 405], [450, 455],
      [260, 440], [150, 350], [205, 275], [150, 205],
      [355, 210], [440, 270], [560, 220],
    ],
  },
];

export function createTrack(level) {
  const { anchors } = level;
  const points = [];

  for (let i = 0; i < anchors.length; i += 1) {
    const p0 = anchors[(i - 1 + anchors.length) % anchors.length];
    const p1 = anchors[i];
    const p2 = anchors[(i + 1) % anchors.length];
    const p3 = anchors[(i + 2) % anchors.length];

    for (let step = 0; step < TRACK_SAMPLES_PER_SEGMENT; step += 1) {
      const t = step / TRACK_SAMPLES_PER_SEGMENT;
      const t2 = t * t;
      const t3 = t2 * t;
      points.push({
        x: 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t
          + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2
          + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        y: 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t
          + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2
          + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
      });
    }
  }

  return points;
}

export function closestTrackPoint(x, y, points) {
  let closestIndex = 0;
  let closestDistanceSquared = Number.POSITIVE_INFINITY;

  for (let i = 0; i < points.length; i += 1) {
    const point = points[i];
    const dx = x - point.x;
    const dy = y - point.y;
    const distanceSquared = dx * dx + dy * dy;
    if (distanceSquared < closestDistanceSquared) {
      closestDistanceSquared = distanceSquared;
      closestIndex = i;
    }
  }

  return { index: closestIndex, distance: Math.sqrt(closestDistanceSquared) };
}

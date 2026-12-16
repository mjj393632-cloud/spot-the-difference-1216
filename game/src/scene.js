// The Glasshouse Atlas — seeded scene generation and procedural painting.
// Every picture is drawn from data: a list of props (orchids, cacti, a brass
// orrery, butterflies, seed packets...). A level clones the prop list and
// mutates a few entries on the right-hand picture; those mutations are the
// differences the player hunts. Same seed, same glasshouse, every time.

export const PANEL_W = 600;
export const PANEL_H = 560;

export const LEVELS = [
  { name: "Spring Morning", note: "First light through the panes", diffs: 5, time: 150, hints: 3, seed: 1201,
    sky: ["#bfe6f2", "#eaf7e9"], peak: "#8fb4c9", hill: "#7db98a", ground: "#5d9c66", bed: "#7a5a3d",
    frame: "#2e5d4b", sun: "#ffd76a", glow: "rgba(255,214,106,0.35)", dusk: 0 },
  { name: "Orchid Noon", note: "The orchid bench in full bloom", diffs: 6, time: 150, hints: 3, seed: 2407,
    sky: ["#a8dcf5", "#fdf3d8"], peak: "#7fa8c4", hill: "#6fae7d", ground: "#54945e", bed: "#6e4f33",
    frame: "#27543f", sun: "#ffe08a", glow: "rgba(255,224,138,0.4)", dusk: 0 },
  { name: "Fern Hollow", note: "Cool shade under the great arch", diffs: 7, time: 165, hints: 3, seed: 3613,
    sky: ["#b7e3d9", "#eef6df"], peak: "#84b3a6", hill: "#5f9c74", ground: "#47855a", bed: "#64482e",
    frame: "#1f4d3a", sun: "#ffedb0", glow: "rgba(255,237,176,0.3)", dusk: 0 },
  { name: "Cactus Sun", note: "The dry wing, bright and spiny", diffs: 8, time: 165, hints: 3, seed: 4829,
    sky: ["#a5ddf7", "#fff0cf"], peak: "#93b3c9", hill: "#8ab06e", ground: "#6d9c54", bed: "#8a6238",
    frame: "#315c46", sun: "#ffd166", glow: "rgba(255,209,102,0.45)", dusk: 0 },
  { name: "Golden Hour", note: "Long shadows on the stone path", diffs: 9, time: 180, hints: 2, seed: 6041,
    sky: ["#f7c98b", "#fdeecb"], peak: "#a58bb0", hill: "#7d9c66", ground: "#5c8a52", bed: "#6e4a2c",
    frame: "#3d4a35", sun: "#ffab4a", glow: "rgba(255,171,74,0.45)", dusk: 0.35 },
  { name: "Starlit Glasshouse", note: "The orrery turns under early stars", diffs: 10, time: 195, hints: 2, seed: 7253,
    sky: ["#2c4470", "#7d8fb8"], peak: "#4a5d86", hill: "#3d6b58", ground: "#33594a", bed: "#4c3826",
    frame: "#1c2f2a", sun: "#f4ecd2", glow: "rgba(244,236,210,0.3)", dusk: 1 },
];

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Prop catalogue: type, x, y (in 600x560 panel space), scale, main colour,
// second colour, pattern, count. Positions are hand-placed so props spread
// across sky, shelves, terraces and path; the seed jitters them per level.
const CATALOGUE = [
  ["sun",        486,  84, 1.00, "#ffd76a", "#ffb84d", 0, 12],
  ["cloud",      118,  72, 1.00, "#ffffff", "#e8f2f7", 0, 4],
  ["cloud",      318,  52, 0.78, "#ffffff", "#e2eef5", 1, 3],
  ["bird",       196, 116, 1.00, "#3d6b8a", "#f2a65a", 0, 2],
  ["bird",       402, 132, 0.82, "#7a4a8a", "#ffd76a", 0, 2],
  ["hanger",      84, 168, 1.00, "#c96f4a", "#e88ca0", 0, 5],
  ["hanger",     300, 148, 0.92, "#4a7d9c", "#ffd76a", 1, 5],
  ["hanger",     518, 172, 1.00, "#7d9c4a", "#c98ae8", 0, 5],
  ["beehive",    170, 196, 0.90, "#e8b84d", "#c98a2e", 0, 4],
  ["butterfly",  238, 238, 1.00, "#e87ab0", "#7a4a8a", 0, 4],
  ["butterfly",  440, 252, 0.88, "#5aa8e8", "#2e5d8a", 1, 4],
  ["sunflower",   52, 330, 1.00, "#ffb84d", "#7a4a1e", 0, 12],
  ["telescope",  522, 330, 1.00, "#b08a3d", "#6e4f1e", 0, 3],
  ["orrery",      96, 392, 0.95, "#c9a24d", "#4a7d9c", 0, 3],
  ["signpost",   300, 368, 1.00, "#8a6238", "#f2e3c2", 0, 3],
  ["fountain",   300, 452, 1.00, "#9cb8c4", "#cfe6f2", 0, 5],
  ["orchid",     168, 402, 1.00, "#e88ca0", "#a03d6b", 0, 5],
  ["orchid",     438, 402, 0.94, "#c98ae8", "#6b3da0", 1, 5],
  ["fern",       216, 448, 1.00, "#3d8a54", "#2e6b3d", 0, 7],
  ["fern",       392, 448, 0.92, "#4a9c5d", "#357a45", 0, 7],
  ["cactus",      66, 472, 1.00, "#4a9c6b", "#e87ab0", 0, 6],
  ["cactus",     540, 476, 0.90, "#3d8a5d", "#ffd76a", 1, 5],
  ["tulips",     140, 486, 1.00, "#e85d5d", "#ffd76a", 0, 4],
  ["tulips",     466, 490, 0.95, "#f2a65a", "#e87ab0", 1, 4],
  ["can",        238, 508, 1.00, "#5aa8a0", "#357a72", 0, 3],
  ["can",        368, 512, 0.90, "#c96f4a", "#8a4a2e", 1, 3],
  ["packet",     196, 342, 0.95, "#e8b84d", "#c94a4a", 0, 3],
  ["packet",     404, 342, 0.95, "#7db98a", "#2e6b3d", 1, 3],
  ["mushroom",   118, 528, 0.95, "#d94f4f", "#fff3e0", 0, 5],
  ["mushroom",   496, 530, 0.85, "#e88a4d", "#fff3e0", 0, 4],
  ["lantern",    262, 452, 0.92, "#8a8a92", "#ffd76a", 0, 3],
  ["lantern",    344, 452, 0.92, "#8a8a92", "#ffd76a", 1, 3],
  ["pot",         44, 532, 0.95, "#c96f4a", "#7db98a", 0, 4],
  ["pot",        560, 534, 0.95, "#4a7d9c", "#e88ca0", 1, 4],
  ["label",      160, 438, 0.90, "#f2e3c2", "#c94a4a", 0, 2],
  ["label",      446, 440, 0.90, "#f2e3c2", "#2e6b8a", 1, 2],
  ["bench",      300, 532, 1.00, "#8a6238", "#6e4a2c", 0, 4],
  ["bee",        262, 286, 0.95, "#ffd76a", "#3d3d3d", 0, 3],
  ["bee",        356, 300, 0.85, "#ffd76a", "#3d3d3d", 0, 3],
  ["vine",        36, 238, 1.00, "#4a9c5d", "#e85d7a", 0, 6],
  ["vine",       566, 242, 1.00, "#3d8a54", "#ffb84d", 1, 6],
];

const RECOLOURS = {
  orchid: ["#e88ca0", "#c98ae8", "#ffd76a", "#7ab8e8", "#f27d5d"],
  tulips: ["#e85d5d", "#f2a65a", "#c98ae8", "#ffd76a"],
  butterfly: ["#e87ab0", "#5aa8e8", "#ffb84d", "#7dd98a"],
  can: ["#5aa8a0", "#c96f4a", "#7a9cc9", "#c9b84d"],
  packet: ["#e8b84d", "#7db98a", "#e88ca0", "#7ab8e8"],
  mushroom: ["#d94f4f", "#e88a4d", "#9c6bd9", "#4a9c8a"],
  hanger: ["#c96f4a", "#4a7d9c", "#7d9c4a", "#a05d8a"],
  pot: ["#c96f4a", "#4a7d9c", "#7d9c4a", "#b08a3d"],
  bird: ["#3d6b8a", "#7a4a8a", "#c94a4a", "#3d8a6b"],
  sun: ["#ffd76a", "#ffab4a", "#f4ecd2"],
  label: ["#f2e3c2", "#f7d9d9", "#d9ecf7"],
  cactus: ["#4a9c6b", "#3d8a5d", "#5dab7a"],
  fern: ["#3d8a54", "#4a9c5d", "#2e7d6b"],
  sunflower: ["#ffb84d", "#ffd76a", "#f27d5d"],
  lantern: ["#8a8a92", "#7a8a7d", "#9c7d6b"],
  signpost: ["#8a6238", "#7d6b4a", "#5d7d6b"],
  beehive: ["#e8b84d", "#d9a03d", "#c98a2e"],
  vine: ["#4a9c5d", "#3d8a54", "#5dab6b"],
  telescope: ["#b08a3d", "#9c7d4a", "#7d8a92"],
  orrery: ["#c9a24d", "#b08a3d", "#8a9cb8"],
  fountain: ["#9cb8c4", "#b8c4a8", "#c4b89c"],
  bench: ["#8a6238", "#7d5a3d", "#5d7d6b"],
  cloud: ["#ffffff", "#f7ead9", "#e8f2f7"],
  bee: ["#ffd76a", "#ffb84d"],
};

const KINDS = {
  sun: ["resize", "recolour", "count"],
  cloud: ["move", "resize", "vanish"],
  bird: ["recolour", "move", "vanish", "resize"],
  hanger: ["recolour", "pattern", "count", "resize"],
  beehive: ["resize", "count", "move"],
  butterfly: ["recolour", "vanish", "move", "pattern"],
  sunflower: ["count", "resize", "recolour"],
  telescope: ["rotate", "recolour", "resize"],
  orrery: ["count", "recolour", "rotate"],
  signpost: ["pattern", "rotate", "recolour", "count"],
  fountain: ["count", "recolour", "pattern"],
  orchid: ["recolour", "count", "resize", "pattern"],
  fern: ["count", "resize", "recolour"],
  cactus: ["count", "resize", "pattern", "recolour"],
  tulips: ["recolour", "count", "pattern"],
  can: ["recolour", "move", "rotate", "pattern"],
  packet: ["recolour", "pattern", "move", "rotate"],
  mushroom: ["recolour", "count", "vanish", "resize"],
  lantern: ["pattern", "recolour", "resize"],
  pot: ["recolour", "pattern", "count"],
  label: ["pattern", "recolour", "rotate", "move"],
  bench: ["pattern", "recolour", "count"],
  bee: ["move", "vanish", "resize"],
  vine: ["count", "recolour", "pattern"],
};

const KIND_LABEL = {
  vanish: "something vanished", appear: "something appeared", recolour: "a colour changed",
  resize: "something changed size", move: "something moved", pattern: "a pattern changed",
  rotate: "something tilted", count: "a count changed",
};

export function makeScene(levelIndex) {
  const level = LEVELS[levelIndex];
  const rng = mulberry32(level.seed * 7919 + 17);
  const props = CATALOGUE.map((row, i) => ({
    id: i, type: row[0],
    x: row[1] + (rng() - 0.5) * 14,
    y: row[2] + (rng() - 0.5) * 10,
    s: row[3] * (0.94 + rng() * 0.12),
    col: row[4], col2: row[5], pat: row[6], n: row[7],
    ang: 0, present: true, phase: rng() * Math.PI * 2,
  }));
  // Background dressing that is identical on both panels.
  const tufts = [], pebbles = [], blooms = [], stars = [];
  for (let i = 0; i < 90; i++) tufts.push({ x: rng() * PANEL_W, y: 356 + rng() * 198, s: 0.6 + rng() * 0.9, lean: (rng() - 0.5) * 0.6 });
  for (let i = 0; i < 46; i++) pebbles.push({ x: 236 + rng() * 128 + (rng() - 0.5) * 30, y: 396 + rng() * 158, r: 3 + rng() * 7 });
  for (let i = 0; i < 54; i++) blooms.push({ x: rng() * PANEL_W, y: 372 + rng() * 176, c: ["#f7c8d9", "#fff3b0", "#ffffff", "#c8d9f7"][i % 4], r: 2 + rng() * 2.4 });
  for (let i = 0; i < 70; i++) stars.push({ x: rng() * PANEL_W, y: rng() * 250, r: 0.8 + rng() * 1.6, tw: rng() * 6.28 });

  // Choose differences: shuffled candidates, kept apart so rings never merge.
  const order = props.map((p) => p.id);
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  const subtle = levelIndex >= 3; // later levels: smaller, sneakier changes
  const left = props.map((p) => ({ ...p }));
  const right = props.map((p) => ({ ...p }));
  const diffs = [];
  for (const id of order) {
    if (diffs.length >= level.diffs) break;
    const p = props[id];
    if (diffs.some((d) => Math.hypot(d.x - p.x, d.y - p.y) < 92)) continue;
    const kinds = KINDS[p.type] || ["recolour"];
    let kind = kinds[Math.floor(rng() * kinds.length)];
    if (!subtle && rng() < 0.3 && kinds.includes("vanish")) kind = "vanish";
    const r = right[id], l = left[id];
    if (kind === "vanish" && rng() < 0.35) { kind = "appear"; l.present = false; r.present = true; }
    else if (kind === "vanish") r.present = false;
    else if (kind === "recolour") {
      const pool = (RECOLOURS[p.type] || [p.col]).filter((c) => c !== p.col);
      r.col = pool[Math.floor(rng() * pool.length)];
    } else if (kind === "resize") r.s = p.s * (rng() < 0.5 ? (subtle ? 0.74 : 0.62) : (subtle ? 1.3 : 1.45));
    else if (kind === "move") { const d = subtle ? 24 : 34; r.x = p.x + (p.x > 300 ? -d : d); r.y = p.y - 6; }
    else if (kind === "pattern") r.pat = (p.pat + 1) % 3;
    else if (kind === "rotate") r.ang = p.ang + (rng() < 0.5 ? -1 : 1) * (subtle ? 0.42 : 0.62);
    else if (kind === "count") r.n = Math.max(1, p.n + (rng() < 0.5 ? -2 : 2));
    diffs.push({
      id, kind, label: KIND_LABEL[kind], found: false,
      x: (l.x + r.x) / 2, y: (l.y + r.y) / 2,
      lx: l.x, ly: l.y, rx: r.x, ry: r.y,
      r: Math.max(30, 40 * p.s),
    });
  }
  return { level, levelIndex, left, right, diffs, tufts, pebbles, blooms, stars };
}

// ---------- painting helpers ----------
function circle(c, x, y, r, fill) { c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fillStyle = fill; c.fill(); }
function ell(c, x, y, rx, ry, rot, fill) { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 6.2832); c.fillStyle = fill; c.fill(); }
function rr(c, x, y, w, h, r, fill) {
  c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill();
}
function line(c, x1, y1, x2, y2, w, stroke) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.lineWidth = w; c.strokeStyle = stroke; c.lineCap = "round"; c.stroke();
}
function leaf(c, x, y, len, ang, col) {
  c.save(); c.translate(x, y); c.rotate(ang);
  c.beginPath(); c.moveTo(0, 0);
  c.quadraticCurveTo(len * 0.5, -len * 0.32, len, 0);
  c.quadraticCurveTo(len * 0.5, len * 0.32, 0, 0);
  c.fillStyle = col; c.fill();
  line(c, 2, 0, len - 3, 0, 1.4, "rgba(0,0,0,0.18)");
  c.restore();
}
function flower(c, x, y, r, col, centre, petals) {
  for (let i = 0; i < petals; i++) {
    const a = (i / petals) * 6.2832;
    ell(c, x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72, r * 0.62, r * 0.4, a, col);
  }
  circle(c, x, y, r * 0.42, centre);
}
function potShape(c, x, y, w, h, col, pat) {
  c.beginPath();
  c.moveTo(x - w / 2, y); c.lineTo(x + w / 2, y);
  c.lineTo(x + w * 0.36, y + h); c.lineTo(x - w * 0.36, y + h);
  c.closePath(); c.fillStyle = col; c.fill();
  rr(c, x - w / 2 - 3, y - 8, w + 6, 11, 3, col);
  c.fillStyle = "rgba(0,0,0,0.16)"; c.fillRect(x - w / 2 - 3, y + 1, w + 6, 3);
  if (pat === 1) { c.fillStyle = "rgba(255,255,255,0.75)"; for (let i = -1; i <= 1; i++) circle(c, x + i * w * 0.26, y + h * 0.55, 3.4, "rgba(255,255,255,0.8)"); }
  if (pat === 2) { line(c, x - w * 0.42, y + h * 0.4, x + w * 0.42, y + h * 0.4, 4, "rgba(255,255,255,0.8)"); line(c, x - w * 0.4, y + h * 0.68, x + w * 0.4, y + h * 0.68, 4, "rgba(255,255,255,0.8)"); }
}

const PAINTERS = {
  sun(c, p, t, lv) {
    const r = 30 * p.s;
    const g = c.createRadialGradient(p.x, p.y, 4, p.x, p.y, r * 2.6);
    g.addColorStop(0, lv.glow); g.addColorStop(1, "rgba(255,255,255,0)");
    circle(c, p.x, p.y, r * 2.6, g);
    if (lv.dusk > 0.8) { // crescent moon for the starlit level
      circle(c, p.x, p.y, r * 0.82, p.col);
      circle(c, p.x + r * 0.38, p.y - r * 0.22, r * 0.7, lv.sky[0]);
      circle(c, p.x - r * 0.3, p.y + r * 0.25, 3.5, "rgba(0,0,0,0.12)");
      circle(c, p.x - r * 0.05, p.y - r * 0.4, 2.6, "rgba(0,0,0,0.12)");
    } else {
      c.save(); c.translate(p.x, p.y); c.rotate(t * 0.02);
      for (let i = 0; i < p.n; i++) {
        const a = (i / p.n) * 6.2832;
        line(c, Math.cos(a) * r * 1.18, Math.sin(a) * r * 1.18, Math.cos(a) * r * 1.5, Math.sin(a) * r * 1.5, 4, p.col2);
      }
      c.restore();
      circle(c, p.x, p.y, r, p.col);
      circle(c, p.x - r * 0.3, p.y - r * 0.3, r * 0.34, "rgba(255,255,255,0.55)");
    }
  },
  cloud(c, p) {
    const s = p.s;
    ell(c, p.x, p.y, 44 * s, 17 * s, 0, p.col);
    ell(c, p.x - 26 * s, p.y + 5 * s, 28 * s, 13 * s, 0, p.col);
    ell(c, p.x + 28 * s, p.y + 5 * s, 30 * s, 14 * s, 0, p.col);
    ell(c, p.x - 4 * s, p.y - 11 * s, 27 * s, 16 * s, 0, p.col);
    ell(c, p.x + 6 * s, p.y + 9 * s, 36 * s, 9 * s, 0, p.col2);
  },
  bird(c, p, t) {
    const s = p.s, flap = Math.sin(t * 6 + p.phase) * 0.35;
    ell(c, p.x, p.y, 15 * s, 9 * s, -0.15, p.col);
    circle(c, p.x + 14 * s, p.y - 6 * s, 7 * s, p.col);
    c.beginPath(); c.moveTo(p.x + 20 * s, p.y - 7 * s); c.lineTo(p.x + 30 * s, p.y - 4 * s); c.lineTo(p.x + 20 * s, p.y - 2 * s);
    c.closePath(); c.fillStyle = p.col2; c.fill();
    circle(c, p.x + 16 * s, p.y - 8 * s, 1.8 * s, "#1c2b33");
    leaf(c, p.x - 2 * s, p.y - 4 * s, 24 * s, -2.5 + flap, p.col2);
    leaf(c, p.x - 13 * s, p.y + 1 * s, 17 * s, 2.9, p.col);
    ell(c, p.x + 2 * s, p.y + 4 * s, 9 * s, 5 * s, -0.1, "rgba(255,255,255,0.75)");
  },
  hanger(c, p, t) {
    const s = p.s, sway = Math.sin(t * 0.9 + p.phase) * 2.5;
    line(c, p.x, 6, p.x + sway, p.y - 16 * s, 2, "rgba(60,50,35,0.65)");
    line(c, p.x - 20 * s + sway, p.y - 2 * s, p.x + sway, p.y - 18 * s, 1.6, "rgba(60,50,35,0.5)");
    line(c, p.x + 20 * s + sway, p.y - 2 * s, p.x + sway, p.y - 18 * s, 1.6, "rgba(60,50,35,0.5)");
    for (let i = 0; i < p.n; i++) {
      const a = -2.6 + i * (2.2 / Math.max(1, p.n - 1));
      leaf(c, p.x + sway, p.y - 6 * s, 30 * s, a, i % 2 ? "#3d8a54" : "#4a9c5d");
    }
    for (let i = 0; i < 4; i++) flower(c, p.x + sway + (i - 1.5) * 15 * s, p.y - 16 * s - (i % 2) * 8 * s, 7 * s, p.col2, "#fff3b0", 5);
    potShape(c, p.x + sway, p.y, 46 * s, 30 * s, p.col, p.pat);
  },
  beehive(c, p) {
    const s = p.s;
    line(c, p.x, 40, p.x, p.y - 30 * s, 2.4, "rgba(60,50,35,0.6)");
    for (let i = 0; i < p.n; i++) {
      const w = (44 - Math.abs(i - (p.n - 1) / 2) * 7) * s;
      rr(c, p.x - w / 2, p.y - 28 * s + i * 14 * s, w, 15 * s, 7 * s, i % 2 ? p.col2 : p.col);
    }
    ell(c, p.x, p.y + 16 * s, 7 * s, 5 * s, 0, "#5d4020");
  },
  butterfly(c, p, t) {
    const s = p.s, bob = Math.sin(t * 2.2 + p.phase) * 5, flap = 0.45 + Math.abs(Math.sin(t * 7 + p.phase)) * 0.55;
    const y = p.y + bob;
    for (const dir of [-1, 1]) {
      ell(c, p.x + dir * 14 * s * flap, y - 7 * s, 15 * s * flap, 10 * s, dir * -0.5, p.col);
      ell(c, p.x + dir * 12 * s * flap, y + 8 * s, 12 * s * flap, 8 * s, dir * 0.55, p.col);
      if (p.pat === 0) { circle(c, p.x + dir * 16 * s * flap, y - 8 * s, 3.4 * s, "#ffffff"); circle(c, p.x + dir * 12 * s * flap, y + 8 * s, 2.6 * s, "#ffffff"); }
      if (p.pat === 1) line(c, p.x + dir * 4 * s, y - 12 * s, p.x + dir * 22 * s * flap, y + 2 * s, 3 * s, p.col2);
      if (p.pat === 2) circle(c, p.x + dir * 15 * s * flap, y - 2 * s, 5 * s, p.col2);
    }
    ell(c, p.x, y, 4 * s, 13 * s, 0, "#3d2b3d");
    circle(c, p.x, y - 14 * s, 4.4 * s, "#3d2b3d");
    line(c, p.x, y - 16 * s, p.x - 8 * s, y - 26 * s, 1.6, "#3d2b3d");
    line(c, p.x, y - 16 * s, p.x + 8 * s, y - 26 * s, 1.6, "#3d2b3d");
  },
  bee(c, p, t) {
    const s = p.s, bob = Math.sin(t * 3.4 + p.phase) * 4;
    const y = p.y + bob;
    ell(c, p.x - 2 * s, y - 11 * s, 10 * s, 5 * s, -0.5, "rgba(255,255,255,0.75)");
    ell(c, p.x + 7 * s, y - 10 * s, 9 * s, 4.6 * s, 0.4, "rgba(255,255,255,0.65)");
    ell(c, p.x, y, 15 * s, 10 * s, 0, p.col);
    for (let i = 0; i < p.n; i++) line(c, p.x - 7 * s + i * 7 * s, y - 9 * s, p.x - 7 * s + i * 7 * s, y + 9 * s, 4.4 * s, p.col2);
    circle(c, p.x + 13 * s, y - 2 * s, 2 * s, "#1c2b33");
  },
  sunflower(c, p, t) {
    const s = p.s, sway = Math.sin(t * 0.8 + p.phase) * 3;
    line(c, p.x, p.y + 96 * s, p.x + sway, p.y, 6 * s, "#3d7d45");
    leaf(c, p.x + 2 * s, p.y + 58 * s, 34 * s, -0.5, "#4a9c5d");
    leaf(c, p.x - 2 * s, p.y + 76 * s, 30 * s, 2.8, "#3d8a54");
    flower(c, p.x + sway, p.y - 8 * s, 27 * s, p.col, p.col2, p.n);
    for (let i = 0; i < 7; i++) circle(c, p.x + sway + (i % 3 - 1) * 8 * s, p.y - 14 * s + Math.floor(i / 3) * 8 * s, 2.2 * s, "rgba(0,0,0,0.35)");
  },
  telescope(c, p) {
    const s = p.s;
    c.save(); c.translate(p.x, p.y); c.rotate(p.ang);
    line(c, -6 * s, 14 * s, -26 * s, 84 * s, 5 * s, "#5d4630");
    line(c, 8 * s, 14 * s, 30 * s, 84 * s, 5 * s, "#5d4630");
    line(c, 0, 16 * s, 0, 86 * s, 5 * s, "#4a3826");
    c.save(); c.rotate(-0.62);
    rr(c, -14 * s, -13 * s, 96 * s, 26 * s, 12 * s, p.col);
    rr(c, 62 * s, -16 * s, 24 * s, 32 * s, 6 * s, p.col2);
    rr(c, -26 * s, -8 * s, 16 * s, 16 * s, 5 * s, p.col2);
    circle(c, 84 * s, 0, 10 * s, "#bfe6f7");
    circle(c, 87 * s, -3 * s, 3.6 * s, "#ffffff");
    for (let i = 0; i < p.n; i++) line(c, (6 + i * 22) * s, -13 * s, (6 + i * 22) * s, 13 * s, 3.4 * s, p.col2);
    c.restore();
    circle(c, 0, 10 * s, 9 * s, p.col2);
    c.restore();
  },
  orrery(c, p, t) {
    const s = p.s;
    rr(c, p.x - 44 * s, p.y + 44 * s, 88 * s, 12 * s, 4 * s, "#6e4a2c");
    line(c, p.x - 36 * s, p.y + 56 * s, p.x - 36 * s, p.y + 88 * s, 6 * s, "#5d3d24");
    line(c, p.x + 36 * s, p.y + 56 * s, p.x + 36 * s, p.y + 88 * s, 6 * s, "#5d3d24");
    line(c, p.x, p.y + 44 * s, p.x, p.y + 4 * s, 5 * s, p.col2);
    const cols = ["#e88ca0", "#7ab8e8", "#7dd98a", "#ffb84d", "#c98ae8"];
    for (let i = 0; i < p.n; i++) {
      const rad = (22 + i * 17) * s, a = t * (0.25 - i * 0.045) + i * 2.1 + p.phase;
      c.beginPath(); c.ellipse(p.x, p.y, rad, rad * 0.38, 0, 0, 6.2832);
      c.lineWidth = 1.8; c.strokeStyle = "rgba(120,90,40,0.55)"; c.stroke();
      const px = p.x + Math.cos(a) * rad, py = p.y + Math.sin(a) * rad * 0.38;
      line(c, p.x, p.y, px, py, 2, "rgba(120,90,40,0.6)");
      circle(c, px, py, (6.5 - i * 0.7) * s, cols[i % cols.length]);
      circle(c, px - 2 * s, py - 2 * s, 1.8 * s, "rgba(255,255,255,0.8)");
    }
    circle(c, p.x, p.y, 11 * s, p.col);
    circle(c, p.x - 3 * s, p.y - 3 * s, 3.6 * s, "rgba(255,255,255,0.7)");
  },
  signpost(c, p) {
    const s = p.s;
    c.save(); c.translate(p.x, p.y); c.rotate(p.ang * 0.35);
    line(c, 0, -38 * s, 0, 66 * s, 8 * s, "#6e4a2c");
    const boards = [["ORCHIDS", -1], ["FERNS", 1], ["CACTI", -1]];
    for (let i = 0; i < Math.min(p.n, 3); i++) {
      const dir = boards[i][1], y = (-30 + i * 24) * s;
      c.beginPath();
      c.moveTo(-6 * s, y - 10 * s); c.lineTo(dir * 52 * s, y - 10 * s);
      c.lineTo(dir * 66 * s, y); c.lineTo(dir * 52 * s, y + 10 * s); c.lineTo(-6 * s, y + 10 * s);
      c.closePath(); c.fillStyle = p.pat === 1 ? p.col2 : p.col; c.fill();
      c.fillStyle = p.pat === 1 ? "#5d4630" : "#f7ecd2";
      c.font = `bold ${11 * s}px Georgia, serif`;
      c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText(boards[i][0], dir * 26 * s, y + 1);
    }
    circle(c, 0, -42 * s, 6 * s, p.col2);
    c.restore();
  },
  fountain(c, p, t) {
    const s = p.s;
    ell(c, p.x, p.y + 34 * s, 62 * s, 17 * s, 0, p.col);
    ell(c, p.x, p.y + 30 * s, 54 * s, 13 * s, 0, "#7ab8d9");
    ell(c, p.x, p.y + 29 * s, 44 * s, 10 * s, 0, p.col2);
    for (let i = 0; i < p.n; i++) {
      const a = -1.2 + i * (2.4 / Math.max(1, p.n - 1));
      c.beginPath();
      c.moveTo(p.x, p.y - 34 * s);
      c.quadraticCurveTo(p.x + Math.sin(a) * 40 * s, p.y - 52 * s, p.x + Math.sin(a) * 52 * s, p.y + 28 * s);
      c.lineWidth = 2.6 * s; c.strokeStyle = "rgba(160,215,245,0.85)"; c.stroke();
    }
    if (p.pat === 1) for (let i = -2; i <= 2; i++) circle(c, p.x + i * 20 * s, p.y + 44 * s, 4 * s, "rgba(255,255,255,0.8)");
    if (p.pat === 2) line(c, p.x - 56 * s, p.y + 42 * s, p.x + 56 * s, p.y + 42 * s, 4 * s, "rgba(255,255,255,0.7)");
    rr(c, p.x - 7 * s, p.y - 30 * s, 14 * s, 62 * s, 5 * s, p.col);
    ell(c, p.x, p.y - 32 * s, 24 * s, 8 * s, 0, p.col);
    ell(c, p.x, p.y - 34 * s, 18 * s, 5.6 * s, 0, p.col2);
    circle(c, p.x, p.y - 46 * s, 6 * s, p.col);
    const sparkle = 0.5 + 0.5 * Math.sin(t * 5 + p.phase);
    circle(c, p.x - 30 * s, p.y + 26 * s, 2.4 * s, `rgba(255,255,255,${0.4 + sparkle * 0.5})`);
    circle(c, p.x + 34 * s, p.y + 31 * s, 2 * s, `rgba(255,255,255,${0.9 - sparkle * 0.5})`);
  },
  orchid(c, p) {
    const s = p.s;
    for (let i = 0; i < 5; i++) leaf(c, p.x, p.y + 26 * s, 40 * s, -2.7 + i * 0.42, i % 2 ? "#2e7d4a" : "#3d9c5d");
    c.beginPath(); c.moveTo(p.x, p.y + 26 * s);
    c.quadraticCurveTo(p.x + 6 * s, p.y - 22 * s, p.x + 22 * s, p.y - 44 * s);
    c.lineWidth = 3.4 * s; c.strokeStyle = "#357a45"; c.stroke();
    for (let i = 0; i < p.n; i++) {
      const fx = p.x + 22 * s - i * 9 * s, fy = p.y - 44 * s + i * 13 * s;
      flower(c, fx, fy, (13 - i * 1.1) * s, p.col, p.col2, p.pat === 1 ? 6 : 5);
    }
    potShape(c, p.x, p.y + 28 * s, 52 * s, 36 * s, "#b8c4c9", p.pat);
  },
  fern(c, p, t) {
    const s = p.s, sway = Math.sin(t * 0.7 + p.phase) * 0.03;
    for (let i = 0; i < p.n; i++) {
      const a = -2.75 + i * (2.35 / Math.max(1, p.n - 1)) + sway;
      const len = (58 - Math.abs(i - (p.n - 1) / 2) * 6) * s;
      const ex = p.x + Math.cos(a) * len, ey = p.y + Math.sin(a) * len * 0.82 + 16 * s;
      c.beginPath(); c.moveTo(p.x, p.y + 30 * s);
      c.quadraticCurveTo(p.x + Math.cos(a) * len * 0.55, p.y + Math.sin(a) * len * 0.7, ex, ey);
      c.lineWidth = 3 * s; c.strokeStyle = p.col2; c.stroke();
      for (let k = 1; k <= 5; k++) {
        const q = k / 6, lx = p.x + (ex - p.x) * q, ly = p.y + 30 * s + (ey - p.y - 30 * s) * q;
        leaf(c, lx, ly, (17 - k * 2) * s, a + 0.75, p.col);
        leaf(c, lx, ly, (17 - k * 2) * s, a - 0.75 + 3.14, p.col);
      }
    }
    ell(c, p.x, p.y + 38 * s, 30 * s, 9 * s, 0, "rgba(0,0,0,0.16)");
  },
  cactus(c, p) {
    const s = p.s;
    potShape(c, p.x, p.y + 34 * s, 54 * s, 34 * s, "#c98a5d", p.pat);
    rr(c, p.x - 15 * s, p.y - 52 * s, 30 * s, 92 * s, 15 * s, p.col);
    rr(c, p.x - 36 * s, p.y - 26 * s, 17 * s, 44 * s, 8 * s, p.col);
    rr(c, p.x - 36 * s, p.y + 4 * s, 24 * s, 15 * s, 7 * s, p.col);
    rr(c, p.x + 20 * s, p.y - 38 * s, 17 * s, 50 * s, 8 * s, p.col);
    rr(c, p.x + 12 * s, p.y - 2 * s, 24 * s, 15 * s, 7 * s, p.col);
    for (let i = 0; i < p.n; i++) {
      const sx = p.x + (i % 3 - 1) * 9 * s, sy = p.y - 40 * s + Math.floor(i / 3) * 30 * s;
      line(c, sx, sy, sx - 4 * s, sy - 6 * s, 1.7, "rgba(255,255,255,0.85)");
      line(c, sx, sy, sx + 4 * s, sy - 6 * s, 1.7, "rgba(255,255,255,0.85)");
    }
    flower(c, p.x, p.y - 58 * s, 11 * s, p.col2, "#fff3b0", 6);
  },
  tulips(c, p) {
    const s = p.s;
    for (let i = 0; i < p.n; i++) {
      const fx = p.x + (i - (p.n - 1) / 2) * 21 * s, fy = p.y - 26 * s - (i % 2) * 10 * s;
      line(c, fx, p.y + 34 * s, fx, fy + 12 * s, 3.6 * s, "#357a45");
      leaf(c, fx, p.y + 30 * s, 26 * s, i % 2 ? -0.7 : 2.6, "#3d9c5d");
      const col = i % 2 && p.pat !== 1 ? p.col2 : p.col;
      c.beginPath();
      c.moveTo(fx - 10 * s, fy - 8 * s);
      c.quadraticCurveTo(fx - 11 * s, fy + 12 * s, fx, fy + 14 * s);
      c.quadraticCurveTo(fx + 11 * s, fy + 12 * s, fx + 10 * s, fy - 8 * s);
      c.lineTo(fx + 4 * s, fy - 14 * s); c.lineTo(fx, fy - 7 * s); c.lineTo(fx - 4 * s, fy - 14 * s);
      c.closePath(); c.fillStyle = col; c.fill();
      line(c, fx, fy - 6 * s, fx, fy + 11 * s, 2 * s, "rgba(0,0,0,0.15)");
    }
  },
  can(c, p) {
    const s = p.s;
    c.save(); c.translate(p.x, p.y); c.rotate(p.ang * 0.5);
    line(c, -16 * s, 2 * s, -44 * s, -20 * s, 8 * s, p.col2);
    ell(c, -48 * s, -23 * s, 10 * s, 7 * s, -0.7, p.col2);
    c.beginPath(); c.arc(8 * s, -6 * s, 21 * s, 3.4, 6.0);
    c.lineWidth = 6 * s; c.strokeStyle = p.col2; c.stroke();
    rr(c, -24 * s, -18 * s, 52 * s, 44 * s, 9 * s, p.col);
    ell(c, 2 * s, -18 * s, 17 * s, 6 * s, 0, p.col2);
    if (p.pat === 0) flower(c, 2 * s, 4 * s, 10 * s, "#ffffff", "#ffd76a", 5);
    if (p.pat === 1) { line(c, -20 * s, -2 * s, 24 * s, -2 * s, 5 * s, "rgba(255,255,255,0.85)"); line(c, -20 * s, 10 * s, 24 * s, 10 * s, 5 * s, "rgba(255,255,255,0.85)"); }
    if (p.pat === 2) for (let i = -1; i <= 1; i++) circle(c, 2 * s + i * 14 * s, 4 * s, 4.4 * s, "rgba(255,255,255,0.9)");
    c.restore();
  },
  packet(c, p) {
    const s = p.s;
    c.save(); c.translate(p.x, p.y); c.rotate(p.ang * 0.6 - 0.06);
    rr(c, -26 * s, -36 * s, 52 * s, 72 * s, 5 * s, p.col);
    rr(c, -26 * s, -36 * s, 52 * s, 13 * s, 5 * s, p.col2);
    rr(c, -19 * s, -16 * s, 38 * s, 34 * s, 4 * s, "#fff8ea");
    if (p.pat === 0) flower(c, 0, 1 * s, 13 * s, p.col2, "#ffd76a", 6);
    if (p.pat === 1) { leaf(c, -12 * s, 10 * s, 26 * s, -0.9, p.col2); leaf(c, 12 * s, 10 * s, 26 * s, 2.2, p.col2); }
    if (p.pat === 2) { circle(c, 0, -4 * s, 9 * s, p.col2); line(c, 0, 5 * s, 0, 14 * s, 3.4 * s, "#357a45"); }
    for (let i = 0; i < p.n; i++) rr(c, -15 * s, (24 + i * 6) * s - 4 * s, 30 * s, 3 * s, 1.5 * s, "rgba(90,60,30,0.55)");
    c.restore();
  },
  mushroom(c, p) {
    const s = p.s;
    rr(c, p.x - 8 * s, p.y - 4 * s, 16 * s, 26 * s, 6 * s, "#f2e3c2");
    c.beginPath(); c.arc(p.x, p.y - 2 * s, 27 * s, 3.14, 0);
    c.quadraticCurveTo(p.x, p.y + 8 * s, p.x - 27 * s, p.y - 2 * s);
    c.fillStyle = p.col; c.fill();
    const spots = [[-14, -16], [2, -24], [15, -13], [-6, -8], [10, -5], [-19, -6]];
    for (let i = 0; i < Math.min(p.n, spots.length); i++)
      circle(c, p.x + spots[i][0] * s, p.y + spots[i][1] * s, 3.8 * s, p.col2);
    leaf(c, p.x - 24 * s, p.y + 22 * s, 20 * s, -0.4, "#3d9c5d");
    leaf(c, p.x + 24 * s, p.y + 22 * s, 20 * s, 2.7, "#357a45");
  },
  lantern(c, p, t, lv) {
    const s = p.s;
    if (lv.dusk > 0.2 || p.pat === 1) {
      const g = c.createRadialGradient(p.x, p.y - 8 * s, 2, p.x, p.y - 8 * s, 42 * s);
      g.addColorStop(0, "rgba(255,214,106,0.55)"); g.addColorStop(1, "rgba(255,214,106,0)");
      circle(c, p.x, p.y - 8 * s, 42 * s, g);
    }
    rr(c, p.x - 16 * s, p.y + 26 * s, 32 * s, 9 * s, 3 * s, p.col);
    rr(c, p.x - 6 * s, p.y + 8 * s, 12 * s, 20 * s, 3 * s, p.col);
    rr(c, p.x - 17 * s, p.y - 24 * s, 34 * s, 34 * s, 5 * s, p.col);
    rr(c, p.x - 11 * s, p.y - 18 * s, 22 * s, 22 * s, 4 * s, p.pat === 1 ? "#ffe9a8" : "#e8e2cc");
    const flicker = 0.75 + 0.25 * Math.sin(t * 9 + p.phase);
    circle(c, p.x, p.y - 7 * s, 5.4 * s * flicker, p.col2);
    c.beginPath(); c.moveTo(p.x - 22 * s, p.y - 24 * s); c.lineTo(p.x, p.y - 40 * s); c.lineTo(p.x + 22 * s, p.y - 24 * s);
    c.closePath(); c.fillStyle = p.col; c.fill();
    circle(c, p.x, p.y - 42 * s, 4 * s, p.col);
  },
  pot(c, p) {
    const s = p.s;
    for (let i = 0; i < p.n; i++) {
      const a = -2.5 + i * (1.9 / Math.max(1, p.n - 1));
      leaf(c, p.x, p.y - 4 * s, 34 * s, a, i % 2 ? "#3d9c5d" : "#2e7d4a");
    }
    flower(c, p.x - 12 * s, p.y - 24 * s, 8 * s, p.col2, "#fff3b0", 5);
    flower(c, p.x + 13 * s, p.y - 19 * s, 7 * s, p.col2, "#fff3b0", 5);
    potShape(c, p.x, p.y, 50 * s, 38 * s, p.col, p.pat);
  },
  label(c, p) {
    const s = p.s;
    c.save(); c.translate(p.x, p.y); c.rotate(p.ang * 0.5);
    line(c, 0, 6 * s, 0, 40 * s, 4.4 * s, "#8a6238");
    rr(c, -27 * s, -22 * s, 54 * s, 32 * s, 5 * s, p.col);
    c.lineWidth = 2.4 * s; c.strokeStyle = "#b89c6b"; c.stroke();
    if (p.pat === 0) flower(c, -14 * s, -6 * s, 8 * s, p.col2, "#ffd76a", 5);
    if (p.pat === 1) leaf(c, -20 * s, 0, 20 * s, -0.8, p.col2);
    if (p.pat === 2) circle(c, -14 * s, -6 * s, 7 * s, p.col2);
    for (let i = 0; i < p.n + 1; i++) rr(c, -2 * s, (-15 + i * 9) * s, 22 * s, 3.4 * s, 1.7 * s, "rgba(90,60,30,0.6)");
    c.restore();
  },
  bench(c, p) {
    const s = p.s;
    for (let i = 0; i < p.n; i++) rr(c, p.x - 62 * s, p.y - 30 * s + i * 13 * s, 124 * s, 9 * s, 4 * s, i % 2 ? p.col2 : p.col);
    rr(c, p.x - 66 * s, p.y + 8 * s, 132 * s, 11 * s, 4 * s, p.col);
    if (p.pat === 1) for (let i = -2; i <= 2; i++) circle(c, p.x + i * 26 * s, p.y + 13 * s, 3.4 * s, "rgba(255,255,255,0.8)");
    if (p.pat === 2) line(c, p.x - 62 * s, p.y + 13 * s, p.x + 62 * s, p.y + 13 * s, 3.4 * s, "rgba(255,255,255,0.75)");
    line(c, p.x - 54 * s, p.y + 19 * s, p.x - 54 * s, p.y + 42 * s, 7 * s, "#4a4a52");
    line(c, p.x + 54 * s, p.y + 19 * s, p.x + 54 * s, p.y + 42 * s, 7 * s, "#4a4a52");
    line(c, p.x - 62 * s, p.y - 30 * s, p.x - 62 * s, p.y + 10 * s, 6 * s, "#4a4a52");
    line(c, p.x + 62 * s, p.y - 30 * s, p.x + 62 * s, p.y + 10 * s, 6 * s, "#4a4a52");
  },
  vine(c, p) {
    const s = p.s, dir = p.x < 300 ? 1 : -1;
    c.beginPath(); c.moveTo(p.x, p.y - 120 * s);
    c.bezierCurveTo(p.x + dir * 26 * s, p.y - 60 * s, p.x - dir * 14 * s, p.y + 30 * s, p.x + dir * 16 * s, p.y + 110 * s);
    c.lineWidth = 4.4 * s; c.strokeStyle = "#2e6b3d"; c.stroke();
    for (let i = 0; i < p.n; i++) {
      const q = i / Math.max(1, p.n - 1);
      const lx = p.x + dir * Math.sin(q * 5.2) * 16 * s, ly = p.y - 104 * s + q * 200 * s;
      leaf(c, lx, ly, 27 * s, dir > 0 ? -0.5 + (i % 2) * 0.9 : 2.6 - (i % 2) * 0.9, i % 2 ? p.col : "#2e7d4a");
      if (i % 2 === 0) flower(c, lx + dir * 12 * s, ly + 8 * s, 7.5 * s, p.col2, "#fff3b0", 5);
    }
  },
};

function drawBackground(c, scene, t) {
  const lv = scene.level;
  const sky = c.createLinearGradient(0, 0, 0, 380);
  sky.addColorStop(0, lv.sky[0]); sky.addColorStop(1, lv.sky[1]);
  c.fillStyle = sky; c.fillRect(0, 0, PANEL_W, PANEL_H);
  if (lv.dusk > 0.3) {
    for (const st of scene.stars) {
      c.globalAlpha = lv.dusk * (0.45 + 0.55 * Math.abs(Math.sin(t * 1.4 + st.tw)));
      circle(c, st.x, st.y, st.r, "#ffffff");
    }
    c.globalAlpha = 1;
  }
  // Snowy alpine peaks beyond the glass.
  const peaks = [[-30, 300, 120, 130], [90, 300, 210, 96], [230, 300, 330, 142], [360, 300, 470, 104], [480, 300, 640, 136]];
  for (const [x1, yb, x2, yt] of peaks) {
    const mx = (x1 + x2) / 2;
    c.beginPath(); c.moveTo(x1, yb); c.lineTo(mx, yt); c.lineTo(x2, yb); c.closePath();
    c.fillStyle = lv.peak; c.fill();
    c.beginPath();
    c.moveTo(mx - 26, yt + 42); c.lineTo(mx, yt); c.lineTo(mx + 26, yt + 42);
    c.lineTo(mx + 10, yt + 32); c.lineTo(mx, yt + 46); c.lineTo(mx - 12, yt + 31);
    c.closePath(); c.fillStyle = lv.dusk > 0.8 ? "#dfe8f7" : "#ffffff"; c.fill();
    c.beginPath(); c.moveTo(mx, yt); c.lineTo(x2, yb); c.lineTo(mx + 18, yb); c.closePath();
    c.fillStyle = "rgba(0,0,0,0.13)"; c.fill();
  }
  // Rolling hill and pine silhouettes.
  c.beginPath(); c.moveTo(0, 318);
  c.quadraticCurveTo(150, 272, 320, 306);
  c.quadraticCurveTo(470, 334, 600, 300);
  c.lineTo(600, 380); c.lineTo(0, 380); c.closePath();
  c.fillStyle = lv.hill; c.fill();
  for (let i = 0; i < 9; i++) {
    const px = 26 + i * 68, py = 316 - Math.sin(i * 1.7) * 12, s = 0.8 + (i % 3) * 0.22;
    c.beginPath();
    c.moveTo(px, py - 44 * s); c.lineTo(px - 14 * s, py); c.lineTo(px + 14 * s, py); c.closePath();
    c.moveTo(px, py - 58 * s); c.lineTo(px - 10 * s, py - 26 * s); c.lineTo(px + 10 * s, py - 26 * s); c.closePath();
    c.fillStyle = lv.dusk > 0.5 ? "#24473a" : "#2e6b4a"; c.fill();
  }
  // Terraced beds and lawn.
  c.fillStyle = lv.ground; c.fillRect(0, 356, PANEL_W, PANEL_H - 356);
  const tiers = [[356, 34], [404, 36], [456, 40]];
  for (const [ty, th] of tiers) {
    c.fillStyle = lv.bed; c.fillRect(0, ty + th - 9, PANEL_W, 9);
    c.fillStyle = "rgba(255,255,255,0.10)"; c.fillRect(0, ty, PANEL_W, 4);
    c.fillStyle = "rgba(0,0,0,0.10)"; c.fillRect(0, ty + th - 13, PANEL_W, 4);
  }
  // Winding stone path to the fountain.
  c.beginPath();
  c.moveTo(262, 560); c.quadraticCurveTo(282, 470, 292, 402);
  c.lineTo(316, 402); c.quadraticCurveTo(330, 478, 348, 560); c.closePath();
  c.fillStyle = lv.dusk > 0.5 ? "#6b7d84" : "#cfc4a8"; c.fill();
  for (const pb of scene.pebbles) ell(c, pb.x, pb.y, pb.r, pb.r * 0.62, 0.3, "rgba(120,110,90,0.5)");
  for (const b of scene.blooms) { circle(c, b.x, b.y, b.r, b.c); circle(c, b.x, b.y, b.r * 0.4, "#f2c94d"); }
  for (const tf of scene.tufts) {
    for (let k = -1; k <= 1; k++)
      line(c, tf.x, tf.y, tf.x + (tf.lean + k * 0.35) * 12 * tf.s, tf.y - 13 * tf.s, 2, lv.dusk > 0.5 ? "#2e5d46" : "#3d8a54");
  }
  // The great glass arch: mullions behind the plants.
  c.strokeStyle = lv.frame; c.lineWidth = 7;
  c.beginPath(); c.arc(300, 372, 356, Math.PI * 1.06, Math.PI * 1.94); c.stroke();
  c.lineWidth = 4;
  for (const mx of [72, 186, 300, 414, 528]) {
    const top = 372 - Math.sqrt(Math.max(0, 356 * 356 - (mx - 300) * (mx - 300)));
    line(c, mx, Math.max(4, top), mx, 372, 4, lv.frame);
  }
  for (const ry of [128, 238]) {
    c.beginPath(); c.arc(300, 372, 356 - (372 - ry) * 0.62, Math.PI * 1.14, Math.PI * 1.86);
    c.lineWidth = 3; c.strokeStyle = lv.frame; c.globalAlpha = 0.55; c.stroke(); c.globalAlpha = 1;
  }
  // Warm light pooling on the floor.
  const pool = c.createRadialGradient(300, 500, 30, 300, 500, 340);
  pool.addColorStop(0, lv.glow); pool.addColorStop(1, "rgba(255,255,255,0)");
  c.fillStyle = pool; c.fillRect(0, 300, PANEL_W, 260);
}

export function drawScene(c, scene, props, ox, oy, t) {
  c.save();
  c.beginPath(); c.roundRect(ox, oy, PANEL_W, PANEL_H, 18); c.clip();
  c.translate(ox, oy);
  drawBackground(c, scene, t);
  const sorted = [...props].filter((p) => p.present).sort((a, b) => a.y - b.y);
  for (const p of sorted) {
    ell(c, p.x, p.y + 44 * p.s, 30 * p.s, 7 * p.s, 0, "rgba(30,50,35,0.16)");
    PAINTERS[p.type](c, p, t, scene.level);
  }
  // Glass shine over everything, kept faint so differences stay readable.
  const shine = c.createLinearGradient(0, 0, PANEL_W, PANEL_H);
  shine.addColorStop(0, "rgba(255,255,255,0.13)");
  shine.addColorStop(0.35, "rgba(255,255,255,0.02)");
  shine.addColorStop(0.62, "rgba(255,255,255,0.10)");
  shine.addColorStop(1, "rgba(255,255,255,0)");
  c.fillStyle = shine; c.fillRect(0, 0, PANEL_W, PANEL_H);
  if (scene.level.dusk > 0) {
    c.fillStyle = `rgba(24,36,72,${scene.level.dusk * 0.14})`;
    c.fillRect(0, 0, PANEL_W, PANEL_H);
  }
  c.restore();
  c.beginPath(); c.roundRect(ox, oy, PANEL_W, PANEL_H, 18);
  c.lineWidth = 3; c.strokeStyle = "rgba(20,45,35,0.85)"; c.stroke();
}

// The Glasshouse Atlas — a spot-the-difference game in an alpine glasshouse.
// Two near-identical procedural paintings sit side by side; click a difference
// on either one. Six seeded levels, timer, hints, streaks, stars, best scores.
import { LEVELS, PANEL_W, PANEL_H, makeScene, drawScene } from "./scene.js";
import { sound } from "./audio.js";

const W = 1280, H = 720;
const PANEL_Y = 98, LEFT_X = 28, RIGHT_X = 652;
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const statusEl = document.getElementById("status");
const params = new URLSearchParams(location.search);
const shot = params.get("shot");
const frozen = Boolean(shot);

const SAVE_KEY = "glasshouse-atlas-v1";
let save = { best: {} };
try { save = JSON.parse(localStorage.getItem(SAVE_KEY)) || save; } catch { /* fresh start */ }
if (!save.best) save.best = {};
function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch { /* private mode */ } }

const G = {
  state: "menu", // menu | playing | paused | win | timeout
  levelIndex: 0,
  scene: makeScene(0),
  timeLeft: 0, score: 0, streak: 0, bestStreak: 0,
  wrong: 0, hintsLeft: 0, hintsUsed: 0, hintCooldown: 0,
  hintTarget: null, hintUntil: 0,
  shake: 0, marks: [], floaters: [], particles: [],
  message: "", messageUntil: 0,
  stars: 0, timeBonus: 0, lastTickSecond: -1,
  startedAt: 0,
};
let buttons = [];
let elapsed = 0;

function foundCount() { return G.scene.diffs.filter((d) => d.found).length; }
function remaining() { return G.scene.diffs.length - foundCount(); }
function say(text) { statusEl.textContent = text; }
function flash(text, seconds = 2.2) { G.message = text; G.messageUntil = elapsed + seconds; }

function startLevel(index) {
  G.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
  G.scene = makeScene(G.levelIndex);
  G.state = "playing";
  G.timeLeft = G.scene.level.time;
  G.score = 0; G.streak = 0; G.bestStreak = 0;
  G.wrong = 0; G.hintsLeft = G.scene.level.hints; G.hintsUsed = 0;
  G.hintCooldown = 0; G.hintTarget = null; G.hintUntil = 0;
  G.shake = 0; G.marks = []; G.floaters = []; G.particles = [];
  G.stars = 0; G.timeBonus = 0; G.lastTickSecond = -1;
  flash(`${G.scene.level.name} — find ${G.scene.diffs.length} differences`, 2.6);
  say(`Level ${G.levelIndex + 1}, ${G.scene.level.name}. Find ${G.scene.diffs.length} differences.`);
}

function finishWin() {
  G.state = "win";
  G.winAt = elapsed;
  G.timeBonus = Math.round(G.timeLeft) * 5;
  G.score += G.timeBonus;
  const frac = G.timeLeft / G.scene.level.time;
  G.stars = (G.wrong <= 1 && G.hintsUsed === 0 && frac > 0.22) ? 3
    : (G.wrong <= 3 && frac > 0.08) ? 2 : 1;
  const prev = save.best[G.levelIndex] || { score: 0, stars: 0 };
  save.best[G.levelIndex] = {
    score: Math.max(prev.score, G.score),
    stars: Math.max(prev.stars, G.stars),
  };
  persist();
  sound.win();
  say(`Level complete. Score ${G.score}, ${G.stars} stars.`);
}

function finishTimeout() {
  G.state = "timeout";
  G.timeLeft = 0;
  sound.lose();
  say(`Time up. ${remaining()} differences were missed and are ringed in red.`);
}

function burst(x, y) {
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2 + Math.random() * 0.3;
    const sp = 40 + Math.random() * 130;
    G.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, life: 0.75, max: 0.75, r: 2 + Math.random() * 3.4 });
  }
}

function panelPoint(mx, my) {
  for (const [side, ox] of [["left", LEFT_X], ["right", RIGHT_X]]) {
    if (mx >= ox && mx <= ox + PANEL_W && my >= PANEL_Y && my <= PANEL_Y + PANEL_H)
      return { side, ox, x: mx - ox, y: my - PANEL_Y };
  }
  return null;
}

function clickPanel(mx, my) {
  const pt = panelPoint(mx, my);
  if (!pt) return false;
  const hit = G.scene.diffs.find((d) => {
    if (d.found) return false;
    const dx = pt.side === "left" ? d.lx : d.rx;
    const dy = pt.side === "left" ? d.ly : d.ry;
    return Math.hypot(pt.x - dx, pt.y - dy) <= d.r;
  });
  if (hit) {
    hit.found = true;
    G.streak += 1;
    G.bestStreak = Math.max(G.bestStreak, G.streak);
    const gain = 100 + (G.streak - 1) * 25;
    G.score += gain;
    if (G.hintTarget === hit) { G.hintTarget = null; G.hintUntil = 0; }
    burst(pt.ox + (pt.side === "left" ? hit.lx : hit.rx), PANEL_Y + (pt.side === "left" ? hit.ly : hit.ry));
    G.floaters.push({ x: mx, y: my - 14, text: `+${gain}`, life: 1.1, col: "#ffe9a8" });
    sound.found(G.streak);
    flash(remaining() === 0 ? "That was the last one!" : `${hit.label} — ${remaining()} to go`, 1.8);
    say(`Found. ${foundCount()} of ${G.scene.diffs.length}, ${remaining()} remain.`);
    if (remaining() === 0) finishWin();
  } else {
    G.wrong += 1;
    G.streak = 0;
    G.timeLeft = Math.max(0, G.timeLeft - 5);
    G.shake = 0.32;
    G.marks.push({ x: mx, y: my, life: 0.85 });
    G.floaters.push({ x: mx, y: my - 14, text: "−5s", life: 1.1, col: "#ff9d8a" });
    sound.wrong();
    flash("Not a difference — 5 seconds lost", 1.6);
    say(`Wrong click. ${Math.ceil(G.timeLeft)} seconds left.`);
    if (G.timeLeft <= 0) finishTimeout();
  }
  return true;
}

function useHint() {
  if (G.state !== "playing") return;
  if (G.hintsLeft <= 0) { flash("No hints left this level", 1.6); return; }
  if (G.hintCooldown > 0) { flash(`Hint recharging — ${Math.ceil(G.hintCooldown)}s`, 1.4); return; }
  const open = G.scene.diffs.filter((d) => !d.found);
  if (!open.length) return;
  G.hintTarget = open[Math.floor(Math.random() * open.length)];
  G.hintUntil = elapsed + 2.8;
  G.hintCooldown = 8;
  G.hintsLeft -= 1;
  G.hintsUsed += 1;
  G.score = Math.max(0, G.score - 75);
  sound.hint();
  flash("A hint ring pulses on one difference (−75)", 2);
  say("Hint shown on one unfound difference.");
}

// ---------- drawing helpers ----------
function rr(x, y, w, h, r, fill) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill();
}
function text(str, x, y, size, col, align = "center", weight = "bold", font = "Georgia, serif") {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align; ctx.textBaseline = "middle";
  ctx.fillStyle = col; ctx.fillText(str, x, y);
}
function pill(x, y, w, h, fill) {
  rr(x, y, w, h, h / 2, fill);
  ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2);
  ctx.lineWidth = 1.6; ctx.strokeStyle = "rgba(255,240,200,0.35)"; ctx.stroke();
}
function button(x, y, w, h, label, action, opts = {}) {
  const dis = opts.disabled;
  pill(x, y, w, h, dis ? "rgba(90,105,95,0.55)" : (opts.fill || "rgba(38,84,64,0.92)"));
  text(label, x + w / 2, y + h / 2 + 1, opts.size || 17, dis ? "rgba(255,255,255,0.45)" : "#fdf6e0");
  if (!dis) buttons.push({ x, y, w, h, action });
}
function star(cx, cy, r, filled, alpha = 1) {
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 ? r * 0.46 : r;
    const px = cx + Math.cos(a) * rad, py = cy + Math.sin(a) * rad;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = filled ? "#ffd76a" : "rgba(140,115,70,0.28)";
  ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = filled ? "#c98a2e" : "rgba(140,115,70,0.55)"; ctx.stroke();
  ctx.restore();
}
function ring(x, y, r, col, width = 4, dash = null) {
  ctx.save();
  if (dash) ctx.setLineDash(dash);
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.lineWidth = width + 3; ctx.strokeStyle = "rgba(255,255,255,0.9)"; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.lineWidth = width; ctx.strokeStyle = col; ctx.stroke();
  ctx.restore();
}
function fmtTime(s) {
  s = Math.max(0, Math.ceil(s));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function drawBackdrop() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#2c5a45"); g.addColorStop(0.6, "#1d4232"); g.addColorStop(1, "#122e22");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // faint arch tracery behind the HUD
  ctx.save(); ctx.globalAlpha = 0.16; ctx.strokeStyle = "#cfe8d8"; ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(640, 760, 340 + i * 130, Math.PI, Math.PI * 2); ctx.stroke(); }
  ctx.restore();
}

function drawPanels(t) {
  const shakeX = G.shake > 0 ? Math.sin(elapsed * 70) * 7 * G.shake : 0;
  ctx.save(); ctx.translate(shakeX, 0);
  drawScene(ctx, G.scene, G.scene.left, LEFT_X, PANEL_Y, t);
  drawScene(ctx, G.scene, G.scene.right, RIGHT_X, PANEL_Y, t);
  // found rings on BOTH panels
  for (const d of G.scene.diffs) {
    if (d.found) {
      ring(LEFT_X + d.lx, PANEL_Y + d.ly, d.r * 0.82, "#2e9c5d", 4.5);
      ring(RIGHT_X + d.rx, PANEL_Y + d.ry, d.r * 0.82, "#2e9c5d", 4.5);
      for (const [ox, dx, dy] of [[LEFT_X, d.lx, d.ly], [RIGHT_X, d.rx, d.ry]]) {
        const bx = ox + dx + d.r * 0.58, by = PANEL_Y + dy - d.r * 0.58;
        ctx.beginPath(); ctx.arc(bx, by, 11, 0, Math.PI * 2);
        ctx.fillStyle = "#2e9c5d"; ctx.fill();
        ctx.lineWidth = 2.4; ctx.strokeStyle = "#ffffff"; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(bx - 5, by); ctx.lineTo(bx - 1.5, by + 4); ctx.lineTo(bx + 5.5, by - 4.5);
        ctx.lineWidth = 2.6; ctx.strokeStyle = "#ffffff"; ctx.lineCap = "round"; ctx.stroke();
      }
    } else if (G.state === "timeout") {
      const pulse = 1 + Math.sin(elapsed * 4) * 0.08;
      ring(LEFT_X + d.lx, PANEL_Y + d.ly, d.r * 0.82 * pulse, "#d94f4f", 4.5, [9, 6]);
      ring(RIGHT_X + d.rx, PANEL_Y + d.ry, d.r * 0.82 * pulse, "#d94f4f", 4.5, [9, 6]);
    }
  }
  // hint pulse
  if (G.hintTarget && elapsed < G.hintUntil && !G.hintTarget.found) {
    const d = G.hintTarget;
    const phase = (elapsed % 0.9) / 0.9;
    for (const [ox, dx, dy] of [[LEFT_X, d.lx, d.ly], [RIGHT_X, d.rx, d.ry]]) {
      ring(ox + dx, PANEL_Y + dy, d.r * (0.55 + phase * 0.65), "#ffb84d", 4);
      ring(ox + dx, PANEL_Y + dy, d.r * 0.5, "#ff8a3d", 3, [6, 5]);
    }
  }
  // wrong-click X marks
  for (const m of G.marks) {
    ctx.save(); ctx.globalAlpha = Math.min(1, m.life * 1.6);
    ctx.lineWidth = 5; ctx.strokeStyle = "#e85d5d"; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(m.x - 13, m.y - 13); ctx.lineTo(m.x + 13, m.y + 13);
    ctx.moveTo(m.x + 13, m.y - 13); ctx.lineTo(m.x - 13, m.y + 13);
    ctx.stroke(); ctx.restore();
  }
  ctx.restore();
  // particles + floaters (screen space)
  for (const p of G.particles) {
    ctx.save(); ctx.globalAlpha = Math.max(0, p.life / p.max);
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = "#ffe9a8"; ctx.fill(); ctx.restore();
  }
  for (const f of G.floaters) {
    ctx.save(); ctx.globalAlpha = Math.min(1, f.life * 1.4);
    text(f.text, f.x, f.y, 24, f.col);
    ctx.restore();
  }
}

function drawHUD() {
  const lv = G.scene.level;
  text("THE GLASSHOUSE ATLAS", 28, 30, 21, "#fdf6e0", "left");
  text(`Level ${G.levelIndex + 1} · ${lv.name}`, 28, 58, 16, "#bfe0cc", "left", "normal");
  // the counter — big and central, as the bounty asks
  pill(438, 14, 404, 58, "rgba(16,44,33,0.88)");
  text(`Found ${foundCount()} / ${G.scene.diffs.length}`, 592, 44, 32, "#ffe9a8");
  pill(716, 26, 112, 34, remaining() ? "rgba(201,111,74,0.92)" : "rgba(46,156,93,0.92)");
  text(remaining() ? `${remaining()} to go` : "complete", 772, 44, 17, "#ffffff");
  // timer + score
  const urgent = G.state === "playing" && G.timeLeft <= 15;
  pill(862, 14, 128, 58, urgent ? "rgba(150,45,40,0.92)" : "rgba(16,44,33,0.88)");
  text(fmtTime(G.timeLeft), 926, 36, 27, urgent ? "#ffd9d2" : "#ffffff");
  text("time", 926, 60, 12, "rgba(255,255,255,0.65)", "center", "normal");
  pill(1004, 14, 150, 58, "rgba(16,44,33,0.88)");
  text(String(G.score), 1079, 36, 27, "#ffe9a8");
  text(G.streak > 1 ? `score · streak ×${G.streak}` : "score", 1079, 60, 12, "rgba(255,255,255,0.65)", "center", "normal");
  pill(1168, 14, 84, 58, "rgba(16,44,33,0.88)");
  text("✿".repeat(Math.max(0, G.hintsLeft)) || "—", 1210, 36, 19, "#ffb8cd");
  text("hints", 1210, 60, 12, "rgba(255,255,255,0.65)", "center", "normal");
  // timer bar
  const frac = Math.max(0, G.timeLeft / lv.time);
  rr(28, 82, 1224, 7, 3.5, "rgba(255,255,255,0.16)");
  if (frac > 0) rr(28, 82, 1224 * frac, 7, 3.5, urgent ? "#e85d5d" : "#7dd98a");
  // footer: message / instructions + buttons
  const msg = elapsed < G.messageUntil ? G.message
    : "Click a difference on either picture · wrong clicks cost 5s";
  text(msg, 28, 690, 16.5, elapsed < G.messageUntil ? "#ffe9a8" : "rgba(220,240,228,0.75)", "left", "normal");
  const hintLabel = G.hintCooldown > 0 ? `Hint ${Math.ceil(G.hintCooldown)}s` : `Hint (H) · ${G.hintsLeft}`;
  button(742, 670, 128, 40, hintLabel, () => useHint(),
    { disabled: G.state !== "playing" || G.hintsLeft <= 0 || G.hintCooldown > 0, fill: "rgba(160,90,40,0.94)" });
  button(880, 670, 104, 40, G.state === "paused" ? "Resume" : "Pause (P)", () => togglePause());
  button(994, 670, 118, 40, "Restart (R)", () => startLevel(G.levelIndex));
  button(1122, 670, 130, 40, "Menu (Esc)", () => { G.state = "menu"; });
}

function togglePause() {
  if (G.state === "playing") { G.state = "paused"; say("Paused."); }
  else if (G.state === "paused") { G.state = "playing"; say("Resumed."); }
}

function overlayCard(w, h) {
  ctx.fillStyle = "rgba(10,28,20,0.62)"; ctx.fillRect(0, 0, W, H);
  const x = (W - w) / 2, y = (H - h) / 2;
  rr(x, y, w, h, 22, "rgba(24,58,44,0.97)");
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 22);
  ctx.lineWidth = 2; ctx.strokeStyle = "rgba(255,233,168,0.5)"; ctx.stroke();
  return { x, y };
}

function drawMenu(t) {
  drawPanels(t);
  ctx.fillStyle = "rgba(10,28,20,0.55)"; ctx.fillRect(0, 0, W, H);
  const { x, y } = overlayCard(980, 520);
  text("THE GLASSHOUSE ATLAS", W / 2, y + 62, 46, "#fdf6e0");
  text("Spot the difference in an alpine glasshouse — orchids, orreries and all.", W / 2, y + 104, 19, "#bfe0cc", "center", "normal");
  text("Two pictures, a handful of quiet changes. Click a difference on either side.", W / 2, y + 132, 17, "rgba(220,240,228,0.8)", "center", "normal");
  // level cards
  const cw = 140, gap = 14, totalW = cw * 6 + gap * 5;
  let cx = W / 2 - totalW / 2;
  LEVELS.forEach((lv, i) => {
    const cy = y + 168;
    rr(cx, cy, cw, 168, 16, "rgba(255,250,235,0.96)");
    ctx.beginPath(); ctx.roundRect(cx, cy, cw, 168, 16);
    ctx.lineWidth = 2; ctx.strokeStyle = "rgba(120,90,40,0.45)"; ctx.stroke();
    text(String(i + 1), cx + cw / 2, cy + 34, 34, "#2e5d4b");
    text(lv.name, cx + cw / 2, cy + 68, 15.5, "#33473c");
    text(`${lv.diffs} differences`, cx + cw / 2, cy + 92, 14, "#6b7d6b", "center", "normal");
    text(fmtTime(lv.time), cx + cw / 2, cy + 112, 14, "#6b7d6b", "center", "normal");
    const best = save.best[i];
    for (let sIdx = 0; sIdx < 3; sIdx++)
      star(cx + cw / 2 - 26 + sIdx * 26, cy + 140, 11, Boolean(best && best.stars > sIdx));
    if (best) text(`best ${best.score}`, cx + cw / 2, cy + 158, 12, "#8a7a55", "center", "normal");
    const idx = i;
    buttons.push({ x: cx, y: cy, w: cw, h: 168, action: () => startLevel(idx) });
    cx += cw + gap;
  });
  text("How to play:  click either picture  ·  H hint (−75, limited)  ·  wrong click −5s and streak lost", W / 2, y + 382, 17, "#ffe9a8", "center", "normal");
  text("Chain finds for streak bonuses. Finish fast with few mistakes for three stars.", W / 2, y + 410, 16, "rgba(220,240,228,0.85)", "center", "normal");
  text("Keys 1–6 pick a level · P pause · R restart · Esc menu · M mute", W / 2, y + 452, 15, "rgba(220,240,228,0.65)", "center", "normal");
  void x;
}

function drawWin() {
  const { y } = overlayCard(560, 400);
  text("Level Complete", W / 2, y + 58, 40, "#fdf6e0");
  text(`${G.scene.level.name} — every difference found`, W / 2, y + 96, 17, "#bfe0cc", "center", "normal");
  for (let i = 0; i < 3; i++) {
    const pop = frozen ? 1 : Math.min(1, Math.max(0, (elapsed - G.winAt - i * 0.22) * 3));
    star(W / 2 - 72 + i * 72, y + 152, 34 * (0.4 + 0.6 * pop), G.stars > i, pop);
  }
  const rows = [
    ["Time remaining", fmtTime(G.timeLeft)],
    ["Time bonus", `+${G.timeBonus}`],
    ["Best streak", `×${G.bestStreak}`],
    ["Wrong clicks / hints", `${G.wrong} / ${G.hintsUsed}`],
    ["Final score", String(G.score)],
  ];
  rows.forEach(([k, v], i) => {
    text(k, W / 2 - 150, y + 208 + i * 30, 17, "rgba(220,240,228,0.85)", "left", "normal");
    text(v, W / 2 + 150, y + 208 + i * 30, 17, i === rows.length - 1 ? "#ffe9a8" : "#ffffff", "right");
  });
  const by = y + 400 - 58;
  if (G.levelIndex < LEVELS.length - 1)
    button(W / 2 - 252, by, 160, 44, "Next Level →", () => startLevel(G.levelIndex + 1), { fill: "rgba(46,156,93,0.95)", size: 18 });
  button(W / 2 - 80, by, 160, 44, "Replay (R)", () => startLevel(G.levelIndex), { size: 18 });
  button(W / 2 + 92, by, 160, 44, "Menu (Esc)", () => { G.state = "menu"; }, { size: 18 });
}

function drawTimeout() {
  const { y } = overlayCard(560, 252);
  text("Time's Up", W / 2, y + 52, 38, "#ffd9d2");
  text(`${remaining()} difference${remaining() === 1 ? "" : "s"} slipped past — ringed in red on both pictures.`, W / 2, y + 94, 17, "#e8f2ea", "center", "normal");
  text(`Found ${foundCount()} / ${G.scene.diffs.length} · score ${G.score}`, W / 2, y + 126, 17, "#ffe9a8", "center", "normal");
  button(W / 2 - 172, y + 162, 160, 44, "Try Again (R)", () => startLevel(G.levelIndex), { fill: "rgba(46,156,93,0.95)", size: 18 });
  button(W / 2 + 12, y + 162, 160, 44, "Menu (Esc)", () => { G.state = "menu"; }, { size: 18 });
}

function drawPaused() {
  const { y } = overlayCard(440, 300);
  text("Paused", W / 2, y + 56, 38, "#fdf6e0");
  text("The glasshouse waits, quietly photosynthesizing.", W / 2, y + 96, 16, "#bfe0cc", "center", "normal");
  button(W / 2 - 110, y + 128, 220, 44, "Resume (P)", () => togglePause(), { fill: "rgba(46,156,93,0.95)", size: 18 });
  button(W / 2 - 110, y + 184, 220, 44, "Restart (R)", () => startLevel(G.levelIndex), { size: 18 });
  button(W / 2 - 110, y + 240, 220, 44, "Menu (Esc)", () => { G.state = "menu"; }, { size: 18 });
}

function draw(t) {
  buttons = [];
  drawBackdrop();
  if (G.state === "menu") { drawMenu(t); return; }
  drawPanels(t);
  drawHUD();
  if (G.state === "paused") drawPaused();
  else if (G.state === "win") drawWin();
  else if (G.state === "timeout") drawTimeout();
}

// ---------- update ----------
function update(dt) {
  if (frozen) return;
  elapsed += dt;
  if (G.state === "playing") {
    G.timeLeft -= dt;
    if (G.hintCooldown > 0) G.hintCooldown -= dt;
    const sec = Math.ceil(G.timeLeft);
    if (sec <= 10 && sec > 0 && sec !== G.lastTickSecond) { G.lastTickSecond = sec; sound.tick(); }
    if (G.timeLeft <= 0) finishTimeout();
  }
  if (G.shake > 0) G.shake = Math.max(0, G.shake - dt);
  for (const m of G.marks) m.life -= dt;
  G.marks = G.marks.filter((m) => m.life > 0);
  for (const f of G.floaters) { f.life -= dt; f.y -= dt * 34; }
  G.floaters = G.floaters.filter((f) => f.life > 0);
  for (const p of G.particles) {
    p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 190 * dt;
  }
  G.particles = G.particles.filter((p) => p.life > 0);
}

const origFinishWin = finishWin;
// track win time for the star pop animation
G.winAt = 0;

// ---------- input ----------
function canvasPoint(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - rect.left) / rect.width) * W,
    y: ((ev.clientY - rect.top) / rect.height) * H,
  };
}
canvas.addEventListener("pointerdown", (ev) => {
  sound.unlock();
  const { x, y } = canvasPoint(ev);
  handleClick(x, y);
});
function handleClick(x, y) {
  for (let i = buttons.length - 1; i >= 0; i--) {
    const b = buttons[i];
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      sound.click(); b.action(); return;
    }
  }
  if (G.state === "playing") clickPanel(x, y);
}
window.addEventListener("keydown", (ev) => {
  sound.unlock();
  const k = ev.key.toLowerCase();
  if (k === "m") { const m = sound.toggleMute(); flash(m ? "Muted" : "Sound on", 1.2); return; }
  if (G.state === "menu") {
    const n = parseInt(k, 10);
    if (n >= 1 && n <= LEVELS.length) startLevel(n - 1);
    return;
  }
  if (k === "h") useHint();
  else if (k === "p") togglePause();
  else if (k === "r") startLevel(G.levelIndex);
  else if (k === "escape") G.state = "menu";
  else if (k === "enter" && G.state === "win" && G.levelIndex < LEVELS.length - 1) startLevel(G.levelIndex + 1);
});

// ---------- deterministic screenshot states ----------
function setupShot() {
  const levelParam = Math.max(1, Math.min(LEVELS.length, parseInt(params.get("level") || "4", 10) || 4));
  elapsed = 12.4;
  if (shot === "menu") {
    G.scene = makeScene(0); G.state = "menu";
    return;
  }
  startLevel(levelParam - 1);
  const diffs = G.scene.diffs;
  const markFound = (n) => {
    diffs.slice(0, n).forEach((d) => { d.found = true; });
    G.streak = n; G.bestStreak = n;
    G.score = n * 100 + (n * (n - 1) / 2) * 25;
  };
  if (shot === "cover") {
    markFound(3); // several still unfound, counter visible
    G.timeLeft = G.scene.level.time * 0.62;
    G.message = "A colour changed — 5 to go"; G.messageUntil = elapsed + 99;
  } else if (shot === "hint") {
    markFound(4);
    G.timeLeft = G.scene.level.time * 0.48;
    G.hintsLeft = Math.max(0, G.scene.level.hints - 1);
    G.hintsUsed = 1; G.hintCooldown = 6;
    G.hintTarget = diffs.find((d) => !d.found);
    G.hintUntil = elapsed + 99;
    G.message = "A hint ring pulses on one difference (−75)"; G.messageUntil = elapsed + 99;
  } else if (shot === "win") {
    markFound(diffs.length);
    G.timeLeft = G.scene.level.time * 0.41;
    G.wrong = 1;
    finishWin();
    G.winAt = elapsed - 2;
  } else if (shot === "timeout") {
    markFound(Math.max(1, diffs.length - 3));
    G.score = 420;
    finishTimeout();
  }
}
if (shot) setupShot();

// ---------- self-test hook (used by headless verification) ----------
if (params.get("selftest")) {
  const results = [];
  const check = (name, ok) => results.push(`${name}:${ok ? "ok" : "FAIL"}`);
  startLevel(0);
  const d0 = G.scene.diffs[0];
  clickPanel(LEFT_X + d0.lx, PANEL_Y + d0.ly);
  check("find-left", d0.found && foundCount() === 1);
  const before = G.timeLeft;
  // a point far from every unfound difference
  let wrongPt = null;
  outer: for (let gx = 40; gx < 580; gx += 20) for (let gy = 40; gy < 540; gy += 20) {
    if (G.scene.diffs.every((d) => Math.hypot(gx - d.lx, gy - d.ly) > d.r + 14)) { wrongPt = { gx, gy }; break outer; }
  }
  clickPanel(LEFT_X + wrongPt.gx, PANEL_Y + wrongPt.gy);
  check("wrong-penalty", G.wrong === 1 && Math.abs(before - G.timeLeft - 5) < 0.01 && G.streak === 0);
  const hintsBefore = G.hintsLeft;
  useHint();
  check("hint", G.hintsLeft === hintsBefore - 1 && Boolean(G.hintTarget));
  for (const d of G.scene.diffs.filter((x) => !x.found))
    clickPanel(RIGHT_X + d.rx, PANEL_Y + d.ry);
  check("win", G.state === "win" && G.stars >= 1 && G.score > 0);
  check("save", Boolean(save.best[0]));
  startLevel(5);
  check("level6-diffs", G.scene.diffs.length === 10);
  G.timeLeft = 0.01; update(0.05);
  check("timeout", G.state === "timeout");
  const pass = results.every((r) => r.endsWith(":ok"));
  document.title = `SELFTEST ${pass ? "PASS" : "FAIL"} ${results.join(" ")}`;
  say(document.title);
  draw(2.4);
}

// Debug surface for automated checks; harmless in normal play.
window.__glasshouse = {
  get state() { return G.state; },
  get found() { return foundCount(); },
  get remaining() { return remaining(); },
  diffs: () => G.scene.diffs.map((d) => ({
    kind: d.kind, found: d.found,
    left: { x: LEFT_X + d.lx, y: PANEL_Y + d.ly },
    right: { x: RIGHT_X + d.rx, y: PANEL_Y + d.ry },
  })),
  startLevel, click: handleClick,
};

// ---------- main loop ----------
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  draw(frozen ? 2.4 : elapsed);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
void origFinishWin;

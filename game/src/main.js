// Twin Lanterns — a spot-the-difference game in three painted scenes.
// Two near-identical pictures sit side by side; seven details differ in
// the right-hand twin. Click either picture (or steer the keyboard
// reticle and press Enter) to ring a difference on both panels. A big
// remaining counter, a countdown bar, score, mistakes and three
// magnifier hints per scene keep the hunt honest: wrong clicks cost
// five seconds. All art is procedural canvas painting (scenes.js) and
// all sound is synthesized WebAudio (audio.js) — fully offline.
import { LEVELS, PANEL_W, PANEL_H } from './scenes.js';
import { sfx } from './audio.js';

const W = 1280, H = 720;
const PANEL_Y = 126;
const LEFT_X = 32, RIGHT_X = 688;
const HIT_R = 38;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const state = {
  mode: 'title', // title | playing | paused | celebrating | clear | over | win
  levelIndex: 0,
  found: new Set(),
  timeLeft: LEVELS[0].time,
  elapsed: 0,
  score: 0,
  scoreAtLevelStart: 0,
  levelScore: 0,
  mistakes: 0,
  hints: 3,
  hintIndex: -1,
  hintUntil: 0,
  stars: [],
  totalTime: 0,
  lastBonus: 0,
  message: '',
  messageUntil: 0,
  reticle: { x: PANEL_W / 2, y: PANEL_H / 2 },
  reticleOn: false,
  hover: null, // {panel:0|1, x, y} in panel coords
  muted: false,
  celebrateUntil: 0,
  lastTickSecond: -1,
};
let particles = [];
let ripples = []; // wrong-click X marks {panel,x,y,until}
let floaters = []; // {panel,x,y,text,until,col}
let buttons = [];
let panelCanvases = [null, null];
let animT = 0;
let lastTs = performance.now();

function level() { return LEVELS[state.levelIndex]; }
function remaining() { return level().diffs.length - state.found.size; }

function paintPanels() {
  panelCanvases = [false, true].map((variant) => {
    const cv = document.createElement('canvas');
    cv.width = PANEL_W; cv.height = PANEL_H;
    level().draw(cv.getContext('2d'), variant);
    return cv;
  });
}

function say(text) { statusEl.textContent = text; }
function toast(text, secs = 2.2) {
  state.message = text;
  state.messageUntil = animT + secs;
}

function startLevel(index, keepScore = true) {
  state.levelIndex = index;
  if (!keepScore) { state.score = 0; state.stars = []; state.totalTime = 0; }
  state.scoreAtLevelStart = state.score;
  state.levelScore = 0;
  state.found = new Set();
  state.timeLeft = level().time;
  state.elapsed = 0;
  state.mistakes = 0;
  state.hints = 3;
  state.hintIndex = -1;
  state.lastTickSecond = -1;
  state.reticle = { x: PANEL_W / 2, y: PANEL_H / 2 };
  particles = []; ripples = []; floaters = [];
  paintPanels();
  state.mode = 'playing';
  say(`${level().name}. Seven differences to find.`);
}

function burst(panel, x, y) {
  const cols = ['#ffd76a', '#ff9d5c', '#fff3d6', '#7fe0c3'];
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + Math.random() * 0.3;
    const sp = 40 + Math.random() * 110;
    particles.push({
      panel, x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30,
      born: animT, life: 0.7 + Math.random() * 0.5,
      col: cols[i % cols.length], r: 2 + Math.random() * 3,
    });
  }
}

function markAt(panel, x, y) {
  if (state.mode !== 'playing') return;
  const diffs = level().diffs;
  let best = -1, bestD = HIT_R;
  diffs.forEach((d, i) => {
    if (state.found.has(i)) return;
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist < bestD) { bestD = dist; best = i; }
  });
  if (best === -1) {
    // Clicking an already-found ring is forgiven; anything else costs.
    const already = diffs.some((d, i) => state.found.has(i) && Math.hypot(d.x - x, d.y - y) < HIT_R);
    if (already) { sfx.click(); return; }
    state.mistakes++;
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.score = Math.max(state.scoreAtLevelStart, state.score - 25);
    ripples.push({ panel, x, y, until: animT + 0.85 });
    floaters.push({ panel, x, y: y - 18, text: '-5s', until: animT + 1.1, col: '#ff8a7a' });
    sfx.wrong();
    toast('Not a difference — five seconds gone.', 1.6);
    say(`Wrong. ${remaining()} differences remain.`);
    if (state.timeLeft <= 0) gameOver();
    return;
  }
  state.found.add(best);
  state.score += 100;
  state.levelScore += 100;
  if (state.hintIndex === best) state.hintIndex = -1;
  burst(0, diffs[best].x, diffs[best].y);
  burst(1, diffs[best].x, diffs[best].y);
  floaters.push({ panel, x: diffs[best].x, y: diffs[best].y - 30, text: '+100', until: animT + 1.2, col: '#ffd76a' });
  sfx.found(state.found.size - 1);
  toast(`Found: ${diffs[best].label}.`, 2.4);
  say(`Found ${state.found.size} of 7. ${remaining()} remain.`);
  if (remaining() === 0) {
    state.lastBonus = Math.round(state.timeLeft) * 2;
    state.score += state.lastBonus;
    state.levelScore += state.lastBonus;
    state.totalTime += state.elapsed;
    const stars = state.mistakes <= 1 && state.hints === 3 ? 3 : state.mistakes <= 3 ? 2 : 1;
    state.stars[state.levelIndex] = stars;
    state.mode = 'celebrating';
    state.celebrateUntil = animT + 1.15;
    sfx.clear();
  }
}

function useHint() {
  if (state.mode !== 'playing' || state.hints <= 0 || remaining() === 0) return;
  const unfound = level().diffs.map((d, i) => i).filter((i) => !state.found.has(i));
  state.hintIndex = unfound[Math.floor(Math.random() * unfound.length)];
  state.hintUntil = animT + 1.7;
  state.hints--;
  state.score = Math.max(state.scoreAtLevelStart, state.score - 50);
  sfx.hint();
  toast('The magnifier glows near one difference… (-50)', 1.8);
}

function gameOver() {
  state.mode = 'over';
  sfx.over();
  say(`Time up. ${remaining()} differences were still hidden.`);
}

function nextAfterClear() {
  if (state.levelIndex >= LEVELS.length - 1) {
    state.mode = 'win';
    sfx.win();
    say(`Campaign complete. Final score ${state.score}.`);
  } else {
    startLevel(state.levelIndex + 1);
  }
}

// ---------- staged screenshot scenes (real game state, posed) ----------
function stageShot(name) {
  const pose = (index, foundIdx, timeLeft, score, mistakes, hints) => {
    startLevel(index, false);
    state.found = new Set(foundIdx);
    state.timeLeft = timeLeft;
    state.elapsed = level().time - timeLeft;
    state.score = score;
    state.levelScore = score;
    state.mistakes = mistakes;
    state.hints = hints;
    state.mode = 'playing';
  };
  if (name === 'cover') pose(0, [0, 1, 4], 132, 300, 1, 3);
  else if (name === 'harbor') pose(1, [0, 3], 148, 200, 0, 3);
  else if (name === 'garden') pose(2, [0, 1, 3, 4], 96, 400, 2, 2);
  else if (name === 'win') {
    pose(2, [0, 1, 2, 3, 4, 5, 6], 84, 2450, 2, 2);
    state.stars = [3, 2, 3];
    state.totalTime = 312;
    state.lastBonus = 168;
    state.mode = 'win';
  } else if (name === 'title') {
    startLevel(0, false);
    state.mode = 'title';
  }
  animT = 1.25; // frozen, deterministic sparkle/marker phase
}

// ---------- drawing ----------
function rr(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function text(str, x, y, size, col, align = 'left', weight = 600, font = 'system-ui, sans-serif') {
  ctx.fillStyle = col;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
function fmtTime(s) {
  s = Math.max(0, Math.ceil(s));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function drawPanel(panel) {
  const x0 = panel === 0 ? LEFT_X : RIGHT_X;
  // frame + shadow
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = '#2a1e42';
  rr(x0 - 6, PANEL_Y - 6, PANEL_W + 12, PANEL_H + 12, 16);
  ctx.fill();
  ctx.restore();
  ctx.save();
  rr(x0, PANEL_Y, PANEL_W, PANEL_H, 11);
  ctx.clip();
  ctx.drawImage(panelCanvases[panel], x0, PANEL_Y);
  // drifting fireflies / dust motes over the painting
  for (let i = 0; i < 14; i++) {
    const seed = i * 137.5 + panel * 61;
    const fx = x0 + ((seed * 7) % PANEL_W) + Math.sin(animT * 0.7 + seed) * 16;
    const fy = PANEL_Y + ((seed * 13) % PANEL_H) + Math.cos(animT * 0.55 + seed * 1.7) * 12;
    ctx.globalAlpha = 0.16 + 0.14 * (0.5 + 0.5 * Math.sin(animT * 2 + seed));
    ctx.fillStyle = '#ffe9b0';
    ctx.beginPath(); ctx.arc(fx, fy, 2.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // hint glow
  if (state.hintIndex >= 0 && animT < state.hintUntil && state.mode === 'playing') {
    const d = level().diffs[state.hintIndex];
    const pulse = 44 + Math.sin(animT * 9) * 9;
    ctx.strokeStyle = 'rgba(127,224,195,0.95)';
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 8]);
    ctx.beginPath(); ctx.arc(x0 + d.x, PANEL_Y + d.y, pulse, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(127,224,195,0.5)';
    ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(x0 + d.x, PANEL_Y + d.y, pulse + 10, 0, Math.PI * 2); ctx.stroke();
  }
  // found markers on BOTH panels
  for (const i of state.found) {
    const d = level().diffs[i];
    const pulse = 1 + Math.sin(animT * 3.2 + i) * 0.06;
    ctx.strokeStyle = '#ffd76a';
    ctx.lineWidth = 4.5;
    ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 6;
    ctx.beginPath(); ctx.arc(x0 + d.x, PANEL_Y + d.y, 30 * pulse, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,243,214,0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x0 + d.x, PANEL_Y + d.y, 24 * pulse, 0, Math.PI * 2); ctx.stroke();
    ctx.shadowBlur = 0;
    // check badge
    ctx.fillStyle = '#2e9e6b';
    ctx.beginPath(); ctx.arc(x0 + d.x + 24, PANEL_Y + d.y - 24, 11, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x0 + d.x + 18.5, PANEL_Y + d.y - 24);
    ctx.lineTo(x0 + d.x + 22.5, PANEL_Y + d.y - 19.5);
    ctx.lineTo(x0 + d.x + 30, PANEL_Y + d.y - 29);
    ctx.stroke();
  }
  // wrong-click X ripples
  for (const rp of ripples) {
    if (rp.panel !== panel) continue;
    const left = rp.until - animT;
    ctx.globalAlpha = Math.min(1, left * 1.6);
    ctx.strokeStyle = '#ff5a4a';
    ctx.lineWidth = 5; ctx.lineCap = 'round';
    const s = 15 + (0.85 - left) * 12;
    ctx.beginPath();
    ctx.moveTo(x0 + rp.x - s, PANEL_Y + rp.y - s); ctx.lineTo(x0 + rp.x + s, PANEL_Y + rp.y + s);
    ctx.moveTo(x0 + rp.x + s, PANEL_Y + rp.y - s); ctx.lineTo(x0 + rp.x - s, PANEL_Y + rp.y + s);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  // keyboard reticle, mirrored on both panels for easy comparing
  if (state.reticleOn && state.mode === 'playing') {
    const { x, y } = state.reticle;
    ctx.strokeStyle = '#7fe0c3'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x0 + x, PANEL_Y + y, 22, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x0 + x - 32, PANEL_Y + y); ctx.lineTo(x0 + x - 12, PANEL_Y + y);
    ctx.moveTo(x0 + x + 12, PANEL_Y + y); ctx.lineTo(x0 + x + 32, PANEL_Y + y);
    ctx.moveTo(x0 + x, PANEL_Y + y - 32); ctx.lineTo(x0 + x, PANEL_Y + y - 12);
    ctx.moveTo(x0 + x, PANEL_Y + y + 12); ctx.lineTo(x0 + x, PANEL_Y + y + 32);
    ctx.stroke();
    ctx.fillStyle = '#7fe0c3';
    ctx.beginPath(); ctx.arc(x0 + x, PANEL_Y + y, 3, 0, Math.PI * 2); ctx.fill();
  }
  // particles & floaters
  for (const p of particles) {
    if (p.panel !== panel) continue;
    const age = animT - p.born;
    ctx.globalAlpha = Math.max(0, 1 - age / p.life);
    ctx.fillStyle = p.col;
    ctx.beginPath(); ctx.arc(x0 + p.x, PANEL_Y + p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const f of floaters) {
    if (f.panel !== panel) continue;
    const left = f.until - animT;
    ctx.globalAlpha = Math.min(1, left * 1.8);
    text(f.text, x0 + f.x, PANEL_Y + f.y - (1.2 - left) * 26, 24, f.col, 'center', 800);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
  // gold rim + corner tag
  ctx.strokeStyle = 'rgba(232,180,90,0.75)';
  ctx.lineWidth = 2.5;
  rr(x0 - 6, PANEL_Y - 6, PANEL_W + 12, PANEL_H + 12, 16);
  ctx.stroke();
  const tag = panel === 0 ? 'ORIGINAL' : 'THE TWIN';
  ctx.fillStyle = 'rgba(23,16,38,0.82)';
  rr(x0 + 12, PANEL_Y + 12, 104, 26, 13); ctx.fill();
  text(tag, x0 + 64, PANEL_Y + 26, 13, '#ffd76a', 'center', 800);
}

// Hover magnifier: a glass lens zooming the painting under the cursor.
function drawMagnifier() {
  if (!state.hover || state.mode !== 'playing' || shot) return;
  const { panel, x, y } = state.hover;
  const x0 = panel === 0 ? LEFT_X : RIGHT_X;
  const cx = x0 + x, cy = PANEL_Y + y, R = 68, zoom = 1.9;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 18;
  ctx.fillStyle = '#171026';
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.beginPath(); ctx.arc(cx, cy, R - 5, 0, Math.PI * 2); ctx.clip();
  const src = (R * 2) / zoom;
  ctx.drawImage(panelCanvases[panel], x - src / 2, y - src / 2, src, src, cx - R, cy - R, R * 2, R * 2);
  // keep found rings visible inside the lens
  for (const i of state.found) {
    const d = level().diffs[i];
    ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx + (d.x - x) * zoom, cy + (d.y - y) * zoom, 30 * zoom, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = '#e8b45a'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(cx, cy, R - 2, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#8a5a34'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx + R * 0.68, cy + R * 0.68);
  ctx.lineTo(cx + R * 1.22, cy + R * 1.22);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath(); ctx.arc(cx, cy, 3, 0, Math.PI * 2); ctx.fill();
}

function button(x, y, w, h, label, action, primary = false) {
  buttons.push({ x, y, w, h, action });
  ctx.fillStyle = primary ? '#e2483d' : 'rgba(255,243,214,0.10)';
  rr(x, y, w, h, h / 2); ctx.fill();
  ctx.strokeStyle = primary ? '#ffb59d' : 'rgba(232,180,90,0.7)';
  ctx.lineWidth = 2;
  rr(x, y, w, h, h / 2); ctx.stroke();
  text(label, x + w / 2, y + h / 2 + 1, 17, primary ? '#fff6e8' : '#ffe9b0', 'center', 800);
}

function drawHUD() {
  // title + scene name
  text('TWIN LANTERNS', 32, 34, 27, '#ffd76a', 'left', 800, 'Georgia, serif');
  text(`${level().sub} — ${level().name}`, 32, 66, 17, '#e8ddf5', 'left', 600);
  // found pips
  for (let i = 0; i < 7; i++) {
    const x = 40 + i * 30, y = 96;
    ctx.fillStyle = i < state.found.size ? '#ffd76a' : 'rgba(255,243,214,0.16)';
    ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2); ctx.fill();
    if (i < state.found.size) {
      ctx.strokeStyle = '#7a4a12'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x - 4.5, y); ctx.lineTo(x - 1, y + 4); ctx.lineTo(x + 5, y - 4.5); ctx.stroke();
    }
  }
  text(`FOUND ${state.found.size}/7`, 258, 97, 16, '#fff3d6', 'left', 800);
  // centre remaining counter — the number the whole game is about
  text('REMAINING', W / 2, 30, 15, '#b8a8d8', 'center', 800);
  text(String(remaining()), W / 2, 76, 62, remaining() === 0 ? '#7fe0c3' : '#fff3d6', 'center', 800, 'Georgia, serif');
  text(remaining() === 1 ? 'difference to find' : 'differences to find', W / 2, 110, 14, '#b8a8d8', 'center', 600);
  // right cluster: score / mistakes / hints / clock
  text(`SCORE ${state.score}`, W - 32, 32, 22, '#fff3d6', 'right', 800);
  text(`✕ mistakes ${state.mistakes}    🔍 hints ${state.hints}`, W - 32, 62, 16, '#e8ddf5', 'right', 600);
  const frac = Math.max(0, state.timeLeft / level().time);
  const barW = 300, barX = W - 32 - barW, barY = 82;
  ctx.fillStyle = 'rgba(255,243,214,0.14)';
  rr(barX, barY, barW, 14, 7); ctx.fill();
  ctx.fillStyle = frac > 0.45 ? '#2e9e6b' : frac > 0.2 ? '#f2b544' : '#e2483d';
  if (frac > 0) { rr(barX, barY, Math.max(14, barW * frac), 14, 7); ctx.fill(); }
  text(fmtTime(state.timeLeft), barX - 14, barY + 8, 20, frac <= 0.2 ? '#ff8a7a' : '#fff3d6', 'right', 800);
  // centre column between panels: lantern divider + progress lanterns
  const cx = W / 2;
  ctx.strokeStyle = 'rgba(232,180,90,0.35)'; ctx.lineWidth = 2;
  ctx.setLineDash([3, 7]);
  ctx.beginPath(); ctx.moveTo(cx, PANEL_Y + 6); ctx.lineTo(cx, PANEL_Y + PANEL_H - 6); ctx.stroke();
  ctx.setLineDash([]);
  for (let i = 0; i < 7; i++) {
    const y = PANEL_Y + 52 + i * 62;
    const lit = i < state.found.size;
    ctx.globalAlpha = lit ? 1 : 0.32;
    ctx.fillStyle = lit ? '#f2b544' : '#8a7aa8';
    ctx.beginPath(); ctx.ellipse(cx, y, 15, 19, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = lit ? '#ffe9b0' : '#5d4e7a';
    ctx.beginPath(); ctx.ellipse(cx, y, 6, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2a1e42';
    ctx.fillRect(cx - 6, y - 23, 12, 5);
    ctx.fillRect(cx - 6, y + 18, 12, 5);
    ctx.globalAlpha = 1;
  }
  // bottom bar
  text('Click either picture where they differ · arrows/WASD + Enter also mark · H hint · P pause · R restart · M mute',
    32, 648, 15.5, '#b8a8d8', 'left', 600);
  if (state.message && animT < state.messageUntil) {
    text(state.message, 32, 682, 18, '#ffd76a', 'left', 700);
  } else {
    text('Wrong clicks cost 5 seconds. Three magnifier hints per scene (-50 each).',
      32, 682, 15.5, '#8a7aa8', 'left', 600);
  }
  if (state.mode === 'playing') {
    button(W - 32 - 196, 630, 196, 46, `🔍  HINT  (${state.hints} left)`, useHint, state.hints > 0);
  }
}

function overlayPanel(w, h) {
  ctx.fillStyle = 'rgba(16,10,30,0.62)';
  ctx.fillRect(0, 0, W, H);
  const x = (W - w) / 2, y = (H - h) / 2;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 34; ctx.shadowOffsetY = 10;
  ctx.fillStyle = '#241a3e';
  rr(x, y, w, h, 22); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(232,180,90,0.8)'; ctx.lineWidth = 2.5;
  rr(x, y, w, h, 22); ctx.stroke();
  return { x, y };
}
function starsRow(cx, y, earned, size = 30) {
  for (let i = 0; i < 3; i++) {
    const x = cx + (i - 1) * (size * 2.1);
    ctx.fillStyle = i < earned ? '#ffd76a' : 'rgba(255,243,214,0.18)';
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + (k * Math.PI) / 5;
      const rad = k % 2 === 0 ? size : size * 0.45;
      const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
      if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  }
}

function drawOverlays() {
  if (state.mode === 'title') {
    const { y } = overlayPanel(660, 470);
    text('🏮  TWIN LANTERNS  🏮', W / 2, y + 66, 44, '#ffd76a', 'center', 800, 'Georgia, serif');
    text('A spot-the-difference hunt in three painted scenes', W / 2, y + 108, 18, '#e8ddf5', 'center', 600);
    const lines = [
      'Two pictures, almost twins. Seven details differ in the right one —',
      'a colour, a count, a guest who slipped away.',
      '',
      'Click either picture to ring a difference on both.',
      'Wrong clicks cost 5 seconds · 3 magnifier hints per scene',
      'Beat the countdown in the festival street, the dawn harbor',
      'and the tea-house garden to light every lantern.',
    ];
    lines.forEach((ln, i) => text(ln, W / 2, y + 152 + i * 27, 17.5, '#fff3d6', 'center', 600));
    button(W / 2 - 130, y + 372, 260, 54, '▶  START  (Enter)', () => { sfx.unlock(); startLevel(0, false); }, true);
  } else if (state.mode === 'paused') {
    const { y } = overlayPanel(440, 300);
    text('PAUSED', W / 2, y + 70, 38, '#ffd76a', 'center', 800, 'Georgia, serif');
    text(`${remaining()} differences still hiding · ${fmtTime(state.timeLeft)} left`, W / 2, y + 118, 17, '#e8ddf5', 'center', 600);
    button(W / 2 - 120, y + 152, 240, 50, '▶  RESUME  (P)', () => { state.mode = 'playing'; }, true);
    button(W / 2 - 120, y + 216, 240, 46, '↻  RESTART SCENE  (R)', () => { state.score = state.scoreAtLevelStart; startLevel(state.levelIndex); });
  } else if (state.mode === 'clear' || state.mode === 'celebrating') {
    if (state.mode === 'celebrating') {
      text('ALL SEVEN FOUND!', W / 2, 92, 30, '#7fe0c3', 'center', 800, 'Georgia, serif');
      return;
    }
    const { y } = overlayPanel(560, 420);
    text('SCENE CLEAR!', W / 2, y + 58, 38, '#7fe0c3', 'center', 800, 'Georgia, serif');
    text(level().name, W / 2, y + 98, 18, '#e8ddf5', 'center', 600);
    starsRow(W / 2, y + 152, state.stars[state.levelIndex] || 1, 30);
    text(`Time ${fmtTime(state.elapsed)} · mistakes ${state.mistakes} · hints left ${state.hints}`, W / 2, y + 208, 18, '#fff3d6', 'center', 600);
    text(`Time bonus +${state.lastBonus} · scene score ${state.levelScore} · total ${state.score}`, W / 2, y + 242, 18, '#ffd76a', 'center', 700);
    const last = state.levelIndex >= LEVELS.length - 1;
    button(W / 2 - 150, y + 288, 300, 54, last ? '🏮  LIGHT THE LAST LANTERN' : `▶  NEXT: ${LEVELS[state.levelIndex + 1].name.split(' ')[0].toUpperCase()} SCENE`,
      nextAfterClear, true);
    text('Press Enter to continue', W / 2, y + 372, 15, '#b8a8d8', 'center', 600);
  } else if (state.mode === 'over') {
    const { y } = overlayPanel(560, 400);
    text('THE LANTERNS DIM…', W / 2, y + 62, 36, '#ff8a7a', 'center', 800, 'Georgia, serif');
    text(`Time up in ${level().name}.`, W / 2, y + 108, 18, '#e8ddf5', 'center', 600);
    text(`You found ${state.found.size} of 7 — ${remaining()} still hiding.`, W / 2, y + 146, 19, '#fff3d6', 'center', 700);
    text(`Score ${state.score} · mistakes ${state.mistakes}`, W / 2, y + 184, 17, '#b8a8d8', 'center', 600);
    button(W / 2 - 140, y + 226, 280, 54, '↻  TRY THIS SCENE AGAIN', () => { state.score = state.scoreAtLevelStart; startLevel(state.levelIndex); }, true);
    text('Press Enter or R to retry', W / 2, y + 322, 15, '#b8a8d8', 'center', 600);
  } else if (state.mode === 'win') {
    const { y } = overlayPanel(640, 500);
    text('🏆  EVERY LANTERN LIT!', W / 2, y + 64, 40, '#ffd76a', 'center', 800, 'Georgia, serif');
    text('All three scenes solved — twenty-one differences found.', W / 2, y + 106, 18, '#e8ddf5', 'center', 600);
    LEVELS.forEach((lv, i) => {
      text(lv.name, W / 2 - 190, y + 162 + i * 52, 18, '#fff3d6', 'left', 700);
      starsRow(W / 2 + 150, y + 162 + i * 52, state.stars[i] || 0, 17);
    });
    text(`FINAL SCORE  ${state.score}`, W / 2, y + 336, 30, '#ffd76a', 'center', 800);
    text(`Total hunting time ${fmtTime(state.totalTime)}`, W / 2, y + 374, 17, '#b8a8d8', 'center', 600);
    button(W / 2 - 140, y + 404, 280, 52, '▶  PLAY AGAIN  (Enter)', () => startLevel(0, false), true);
  }
}

function draw() {
  buttons = [];
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#1d1433');
  bg.addColorStop(0.55, '#171026');
  bg.addColorStop(1, '#120b20');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  // faint background lanterns
  for (let i = 0; i < 9; i++) {
    const x = 70 + i * 145, y = 26 + Math.sin(i * 2.3) * 8;
    ctx.globalAlpha = 0.10;
    ctx.fillStyle = '#f2b544';
    ctx.beginPath(); ctx.ellipse(x, y, 13, 17, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  drawPanel(0);
  drawPanel(1);
  drawHUD();
  drawMagnifier();
  drawOverlays();
  if (state.muted) text('🔇 muted (M)', W - 32, 706, 14, '#8a7aa8', 'right', 600);
}

// ---------- update ----------
function update(dt) {
  if (shot) return; // staged scenes stay posed
  animT += dt;
  for (const p of particles) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 130 * dt;
  }
  particles = particles.filter((p) => animT - p.born < p.life);
  ripples = ripples.filter((r) => animT < r.until);
  floaters = floaters.filter((f) => animT < f.until);
  if (state.mode === 'celebrating' && animT >= state.celebrateUntil) {
    state.mode = 'clear';
  }
  if (state.mode === 'playing') {
    state.timeLeft -= dt;
    state.elapsed += dt;
    const sec = Math.ceil(state.timeLeft);
    if (sec <= 10 && sec > 0 && sec !== state.lastTickSecond) {
      state.lastTickSecond = sec;
      sfx.tick();
    }
    if (state.timeLeft <= 0) { state.timeLeft = 0; gameOver(); }
  }
}

function frame(ts) {
  const dt = Math.min(0.05, (ts - lastTs) / 1000);
  lastTs = ts;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}

// ---------- input ----------
function fitCanvas() {
  const scale = Math.min(innerWidth / W, innerHeight / H);
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
}
addEventListener('resize', fitCanvas);
fitCanvas();

function toGame(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - rect.left) / rect.width) * W,
    y: ((ev.clientY - rect.top) / rect.height) * H,
  };
}
function panelAt(gx, gy) {
  if (gy < PANEL_Y || gy > PANEL_Y + PANEL_H) return null;
  if (gx >= LEFT_X && gx <= LEFT_X + PANEL_W) return { panel: 0, x: gx - LEFT_X, y: gy - PANEL_Y };
  if (gx >= RIGHT_X && gx <= RIGHT_X + PANEL_W) return { panel: 1, x: gx - RIGHT_X, y: gy - PANEL_Y };
  return null;
}
canvas.addEventListener('pointermove', (ev) => {
  const g = toGame(ev);
  state.hover = panelAt(g.x, g.y);
});
canvas.addEventListener('pointerleave', () => { state.hover = null; });
canvas.addEventListener('pointerdown', (ev) => {
  sfx.unlock();
  const g = toGame(ev);
  for (const b of buttons) {
    if (g.x >= b.x && g.x <= b.x + b.w && g.y >= b.y && g.y <= b.y + b.h) {
      sfx.click();
      b.action();
      return;
    }
  }
  const hit = panelAt(g.x, g.y);
  if (hit && state.mode === 'playing') {
    state.reticle = { x: hit.x, y: hit.y };
    markAt(hit.panel, hit.x, hit.y);
  }
});

addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) ev.preventDefault();
  sfx.unlock();
  if (k === 'm') { state.muted = sfx.toggleMute(); toast(state.muted ? 'Sound off.' : 'Sound on.', 1.2); return; }
  if (state.mode === 'title') {
    if (k === 'enter' || k === ' ') startLevel(0, false);
    return;
  }
  if (state.mode === 'clear') {
    if (k === 'enter' || k === ' ') nextAfterClear();
    return;
  }
  if (state.mode === 'win') {
    if (k === 'enter' || k === ' ') startLevel(0, false);
    return;
  }
  if (state.mode === 'over') {
    if (k === 'enter' || k === 'r' || k === ' ') { state.score = state.scoreAtLevelStart; startLevel(state.levelIndex); }
    return;
  }
  if (k === 'p' || k === 'escape') {
    if (state.mode === 'playing') state.mode = 'paused';
    else if (state.mode === 'paused') state.mode = 'playing';
    return;
  }
  if (state.mode !== 'playing') return;
  if (k === 'h') { useHint(); return; }
  if (k === 'r') { state.score = state.scoreAtLevelStart; startLevel(state.levelIndex); return; }
  const step = ev.shiftKey ? 42 : 16;
  const move = (dx, dy) => {
    state.reticleOn = true;
    state.reticle.x = Math.max(8, Math.min(PANEL_W - 8, state.reticle.x + dx));
    state.reticle.y = Math.max(8, Math.min(PANEL_H - 8, state.reticle.y + dy));
  };
  if (k === 'arrowleft' || k === 'a') move(-step, 0);
  else if (k === 'arrowright' || k === 'd') move(step, 0);
  else if (k === 'arrowup' || k === 'w') move(0, -step);
  else if (k === 'arrowdown' || k === 's') move(0, step);
  else if (k === 'enter' || k === ' ') {
    state.reticleOn = true;
    markAt(0, state.reticle.x, state.reticle.y);
  }
});

// ---------- boot ----------
paintPanels();
if (shot) stageShot(shot);
else say('Twin Lanterns. Press Enter or click Start.');

window.__twinlanterns = {
  state,
  levels: LEVELS,
  panels: { leftX: LEFT_X, rightX: RIGHT_X, y: PANEL_Y, w: PANEL_W, h: PANEL_H },
  remaining,
  startLevel,
  markAt,
  useHint,
};
requestAnimationFrame(frame);

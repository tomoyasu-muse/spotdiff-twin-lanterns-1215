// The three hand-painted scenes of Twin Lanterns. Every picture is drawn
// twice from the same code: once plain (left panel) and once with
// `variant = true` (right panel), which flips exactly seven details —
// a colour, a count, a missing guest. Panel space is 560x480; each
// level lists its seven difference centres in that space so the game
// can ring them, hint at them and judge clicks against them.

export const PANEL_W = 560;
export const PANEL_H = 480;

// ---------- tiny painting helpers ----------
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function grad(c, y0, y1, stops) {
  const g = c.createLinearGradient(0, y0, 0, y1);
  for (const [o, col] of stops) g.addColorStop(o, col);
  return g;
}
function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function ell(c, x, y, rx, ry, col) {
  c.fillStyle = col;
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill();
}
function circ(c, x, y, r, col) { ell(c, x, y, r, r, col); }
function poly(c, pts, col) {
  c.fillStyle = col;
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); c.fill();
}
function line(c, x0, y0, x1, y1, col, w = 2) {
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
}
function glow(c, x, y, r, col) {
  const g = c.createRadialGradient(x, y, 2, x, y, r);
  g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g;
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
}

// A paper lantern: ribbed ellipse, dark caps, warm heart, tassel.
function lantern(c, x, y, r, col, heart = '#ffe9b0') {
  glow(c, x, y, r * 2.1, 'rgba(255,190,90,0.20)');
  ell(c, x, y, r * 0.82, r, col);
  c.strokeStyle = 'rgba(60,20,20,0.35)'; c.lineWidth = 1.4;
  for (const f of [-0.55, -0.28, 0, 0.28, 0.55]) {
    c.beginPath();
    c.ellipse(x, y, Math.max(1.5, r * 0.82 * Math.cos(f * 1.25)), r, 0, 0, Math.PI * 2);
    c.stroke();
  }
  ell(c, x, y, r * 0.34, r * 0.52, heart);
  c.fillStyle = '#3a2430';
  c.fillRect(x - r * 0.3, y - r - 4, r * 0.6, 6);
  c.fillRect(x - r * 0.3, y + r - 2, r * 0.6, 6);
  line(c, x, y + r + 4, x, y + r + 14, '#d9a441', 2.5);
  circ(c, x, y + r + 17, 3, '#d9a441');
}

// A sitting cat silhouette with ears, tail curl and one bright eye.
function cat(c, x, y, s, col = '#241a2e') {
  c.fillStyle = col;
  c.beginPath(); c.ellipse(x, y, 16 * s, 12 * s, 0, 0, Math.PI * 2); c.fill(); // haunch
  c.beginPath(); c.ellipse(x + 3 * s, y - 13 * s, 10 * s, 12 * s, 0, 0, Math.PI * 2); c.fill(); // chest
  circ(c, x + 4 * s, y - 29 * s, 9 * s, col); // head
  poly(c, [[x - 3 * s, y - 35 * s], [x - 4 * s, y - 46 * s], [x + 3 * s, y - 38 * s]], col);
  poly(c, [[x + 8 * s, y - 38 * s], [x + 13 * s, y - 46 * s], [x + 13 * s, y - 34 * s]], col);
  c.strokeStyle = col; c.lineWidth = 5 * s; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - 13 * s, y + 6 * s);
  c.quadraticCurveTo(x - 30 * s, y + 8 * s, x - 27 * s, y - 12 * s); c.stroke();
  circ(c, x + 8 * s, y - 30 * s, 1.7 * s, '#ffd76a');
}

// A festival-goer silhouette: head, robe trapezoid, sash, sandals.
function person(c, x, y, s, robe, skin = '#e8b48c') {
  poly(c, [[x - 13 * s, y], [x - 8 * s, y - 44 * s], [x + 8 * s, y - 44 * s], [x + 13 * s, y]], robe);
  c.fillStyle = 'rgba(255,255,255,0.75)';
  c.fillRect(x - 9 * s, y - 30 * s, 18 * s, 5 * s);
  circ(c, x, y - 53 * s, 9 * s, skin);
  ell(c, x, y - 59 * s, 9.5 * s, 6 * s, '#2b2033'); // hair cap
  circ(c, x, y - 65 * s, 4 * s, '#2b2033'); // bun
  line(c, x - 9 * s, y - 40 * s, x - 17 * s, y - 18 * s, robe, 6 * s);
  line(c, x + 9 * s, y - 40 * s, x + 17 * s, y - 18 * s, robe, 6 * s);
  ell(c, x - 7 * s, y + 2 * s, 6 * s, 2.5 * s, '#3a2a20');
  ell(c, x + 7 * s, y + 2 * s, 6 * s, 2.5 * s, '#3a2a20');
}

// =====================================================================
// Scene 1 — Lantern Festival Street, dusk
// =====================================================================
function drawFestival(c, v) {
  // sky
  c.fillStyle = grad(c, 0, 330, [[0, '#241d4d'], [0.45, '#5b2f63'], [0.78, '#b44a5e'], [1, '#e8834f']]);
  c.fillRect(0, 0, PANEL_W, 340);
  const r = rng(1215);
  for (let i = 0; i < 90; i++) {
    const x = r() * PANEL_W, y = r() * 180, s = r() * 1.8 + 0.5;
    c.globalAlpha = 0.35 + r() * 0.6;
    circ(c, x, y, s, '#fff3d6');
  }
  c.globalAlpha = 1;
  // DIFF 1 — the moon: full on the left, a crescent on the right.
  glow(c, 492, 64, 62, 'rgba(255,240,200,0.35)');
  if (!v) {
    circ(c, 492, 64, 25, '#f7ead0');
    circ(c, 484, 56, 5, '#e6d3ae'); circ(c, 501, 74, 4, '#e6d3ae'); circ(c, 496, 50, 3, '#e6d3ae');
  } else {
    c.fillStyle = '#f7ead0';
    c.beginPath();
    c.arc(492, 64, 25, Math.PI * 0.42, Math.PI * 1.58, false);
    c.arc(506, 64, 21, Math.PI * 1.5, Math.PI * 0.5, true);
    c.closePath(); c.fill();
  }
  // distant rooftops
  c.fillStyle = '#3c2750';
  const roofs = [[150, 268, 90], [225, 250, 80], [300, 262, 95], [380, 246, 70]];
  for (const [x, y, w] of roofs) {
    c.fillRect(x, y, w, 90);
    poly(c, [[x - 8, y + 4], [x + w / 2, y - 26], [x + w + 8, y + 4]], '#2e1e40');
  }
  for (let i = 0; i < 26; i++) {
    c.fillStyle = r() > 0.4 ? 'rgba(255,205,110,0.9)' : 'rgba(70,50,90,0.9)';
    c.fillRect(158 + r() * 285, 262 + r() * 55, 7, 9);
  }
  // side buildings
  c.fillStyle = '#4a2c4e'; c.fillRect(0, 168, 148, 240);
  c.fillStyle = '#54335a'; c.fillRect(412, 158, 148, 250);
  poly(c, [[-10, 172], [74, 128], [158, 172]], '#33203e');
  poly(c, [[402, 162], [486, 116], [570, 162]], '#33203e');
  for (const bx of [18, 58, 98]) for (const by of [196, 240]) {
    c.fillStyle = '#ffca7a'; rr(c, bx, by, 26, 32, 3); c.fill();
    line(c, bx + 13, by, bx + 13, by + 32, '#8a5a34', 3);
    line(c, bx, by + 16, bx + 26, by + 16, '#8a5a34', 3);
  }
  for (const bx of [428, 512]) for (const by of [252, 296]) {
    c.fillStyle = '#ffd08a'; rr(c, bx, by, 26, 32, 3); c.fill();
    line(c, bx + 13, by, bx + 13, by + 32, '#8a5a34', 3);
  }
  // DIFF 3 — hanging sign on the right house: three gold dots / two.
  line(c, 468, 156, 468, 172, '#2b1c30', 4);
  glow(c, 468, 212, 52, 'rgba(255,190,90,0.25)');
  c.fillStyle = '#93324a'; rr(c, 440, 172, 56, 80, 6); c.fill();
  c.strokeStyle = '#e8b45a'; c.lineWidth = 3.5; rr(c, 440, 172, 56, 80, 6); c.stroke();
  circ(c, 468, 192, 7.5, '#ffd76a');
  circ(c, 468, 214, 7.5, '#ffd76a');
  if (!v) circ(c, 468, 236, 7.5, '#ffd76a');
  // vertical banners
  for (const [bx, col] of [[156, '#2e7f86'], [392, '#c94f43']]) {
    line(c, bx + 11, 196, bx + 11, 210, '#2b1c30', 3);
    c.fillStyle = col; rr(c, bx, 210, 22, 86, 4); c.fill();
    c.fillStyle = 'rgba(255,240,210,0.92)';
    for (let i = 0; i < 3; i++) { c.fillRect(bx + 6, 222 + i * 26, 10, 3); c.fillRect(bx + 9.5, 219 + i * 26, 3, 12); }
  }
  // lantern strings (three sagging rows)
  const cols = ['#e2483d', '#f2b544', '#e87fa0', '#3fa7a0', '#f2762e'];
  const rows = [
    { y: 96, sag: 34, n: 7, r: 15 },
    { y: 152, sag: 40, n: 8, r: 17 },
    { y: 214, sag: 34, n: 7, r: 14 },
  ];
  rows.forEach((row, ri) => {
    c.strokeStyle = 'rgba(30,18,36,0.85)'; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(6, row.y);
    c.quadraticCurveTo(PANEL_W / 2, row.y + row.sag * 2, PANEL_W - 6, row.y);
    c.stroke();
    for (let i = 0; i < row.n; i++) {
      const t = (i + 0.5) / row.n;
      const x = 6 + t * (PANEL_W - 12);
      const y = row.y + 2 * row.sag * 2 * t * (1 - t) + row.r + 6;
      // DIFF 6 — one lantern on the middle string is missing on the right.
      if (v && ri === 1 && i === 3) continue;
      line(c, x, y - row.r - 8, x, y - row.r - 2, '#2b1c30', 2);
      lantern(c, x, y, row.r, cols[(i + ri * 2) % cols.length]);
    }
  });
  // DIFF 2 — the big gate lantern: festival red / teal.
  line(c, 84, 40, 84, 78, '#2b1c30', 4);
  lantern(c, 84, 112, 30, v ? '#2e8f96' : '#d93a30');
  line(c, 486, 96, 486, 118, '#2b1c30', 3);
  lantern(c, 486, 140, 19, '#f2b544');
  // street
  c.fillStyle = grad(c, 330, 480, [[0, '#6b4356'], [1, '#3d2a44']]);
  c.fillRect(0, 330, PANEL_W, 150);
  poly(c, [[196, 330], [364, 330], [470, 480], [90, 480]], '#7d5260');
  const r2 = rng(77);
  for (let i = 0; i < 70; i++) {
    const y = 338 + r2() * 136, spread = 60 + (y - 330) * 1.15;
    ell(c, 280 + (r2() - 0.5) * 2 * spread, y, 9 + r2() * 13, 3.5 + r2() * 3, 'rgba(255,220,190,0.13)');
  }
  ell(c, 300, 452, 74, 11, 'rgba(255,170,90,0.20)'); // lantern-light puddle
  ell(c, 300, 452, 46, 6, 'rgba(255,210,140,0.22)');
  // left food stall with striped / spotted awning (DIFF 5)
  c.fillStyle = '#5d3a2e'; c.fillRect(28, 316, 168, 96);
  c.fillStyle = '#7a4b36'; c.fillRect(28, 352, 168, 10);
  for (const gx of [48, 84, 120, 156]) { // skewers & jars on the counter
    circ(c, gx, 342, 9, '#e8a34c'); circ(c, gx + 3, 336, 6, '#c94f43');
  }
  lantern(c, 44, 330, 11, '#f2762e'); lantern(c, 182, 330, 11, '#e87fa0');
  poly(c, [[16, 318], [208, 318], [190, 282], [34, 282]], '#f3e3c2');
  c.save();
  c.beginPath(); c.moveTo(16, 318); c.lineTo(208, 318); c.lineTo(190, 282); c.lineTo(34, 282); c.closePath(); c.clip();
  if (!v) {
    c.fillStyle = '#c94f43';
    for (let x = 20; x < 210; x += 32) c.fillRect(x, 278, 16, 44);
  } else {
    c.fillStyle = '#c94f43';
    for (let x = 34; x < 205; x += 30) for (let y = 290; y < 320; y += 16) circ(c, x + ((y / 16) % 2) * 12, y, 6, '#c94f43');
  }
  c.restore();
  line(c, 16, 318, 208, 318, '#8a4a3a', 4);
  // steam curls
  c.strokeStyle = 'rgba(255,245,230,0.55)'; c.lineWidth = 3;
  for (const sx of [80, 120]) {
    c.beginPath(); c.moveTo(sx, 330);
    c.bezierCurveTo(sx - 8, 314, sx + 8, 306, sx, 290); c.stroke();
  }
  // right stall: crates, jars, noren
  c.fillStyle = '#5d3a2e'; c.fillRect(398, 330, 140, 82);
  poly(c, [[390, 332], [546, 332], [528, 300], [408, 300]], '#2e7f86');
  for (let i = 0; i < 4; i++) {
    c.fillStyle = i % 2 ? '#35939b' : '#2e7f86';
    c.fillRect(404 + i * 34, 332, 30, 34);
    circ(c, 419 + i * 34, 349, 6, 'rgba(255,240,210,0.9)');
  }
  for (const [jx, jc] of [[420, '#b4663a'], [452, '#8a5a8e'], [486, '#b4663a']]) {
    ell(c, jx, 396, 13, 16, jc); ell(c, jx, 382, 8, 5, '#6e4630');
  }
  // people in the street
  person(c, 238, 428, 1.05, '#31556e');
  person(c, 322, 414, 0.92, '#7c3a5e');
  person(c, 282, 388, 0.72, '#3f6e4e');
  person(c, 356, 452, 1.12, '#8e4a2f');
  // woman with a parasol
  person(c, 196, 446, 1.0, '#5e3a7c');
  poly(c, [[158, 384], [234, 384], [196, 352]], '#e87fa0');
  line(c, 196, 352, 206, 420, '#4a2f22', 3);
  // child with a balloon (DIFF 7 — balloon colour)
  person(c, 438, 440, 0.66, '#c9862e');
  line(c, 450, 404, 466, 368, 'rgba(255,255,255,0.8)', 1.6);
  ell(c, 468, 348, 17, 21, v ? '#7c5cd6' : '#e2483d');
  ell(c, 461, 340, 5, 8, 'rgba(255,255,255,0.5)');
  poly(c, [[463, 368], [473, 368], [468, 376]], v ? '#7c5cd6' : '#e2483d');
  // barrel with the cat (DIFF 4 — cat present / gone)
  c.fillStyle = '#7a4b36'; rr(c, 104, 404, 56, 58, 8); c.fill();
  c.fillStyle = '#5d3a2e'; c.fillRect(104, 420, 56, 7); c.fillRect(104, 444, 56, 7);
  ell(c, 132, 406, 28, 7, '#96603f');
  if (!v) cat(c, 132, 398, 0.95);
  // crates & plant, foreground
  c.fillStyle = '#6e4630'; c.fillRect(492, 424, 52, 40);
  line(c, 492, 424, 544, 464, '#54331f', 4); line(c, 544, 424, 492, 464, '#54331f', 4);
  ell(c, 40, 452, 20, 14, '#b4663a');
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.34;
    line(c, 40, 444, 40 + Math.cos(a) * 30, 444 + Math.sin(a) * 30, '#3f7d4e', 5);
  }
  person(c, 150, 466, 1.18, '#31556e');
  person(c, 404, 468, 1.22, '#6e3a5e');
  c.fillStyle = '#6e4630'; c.fillRect(238, 446, 44, 34);
  line(c, 238, 446, 282, 480, '#54331f', 4); line(c, 282, 446, 238, 480, '#54331f', 4);
  lantern(c, 260, 432, 13, '#e87fa0');
  // drifting sparks
  const r3 = rng(9);
  for (let i = 0; i < 34; i++) {
    c.globalAlpha = 0.25 + r3() * 0.55;
    circ(c, r3() * PANEL_W, 240 + r3() * 230, 1.6, '#ffcf87');
  }
  c.globalAlpha = 1;
}

// =====================================================================
// Scene 2 — Dawn Harbor
// =====================================================================
function gull(c, x, y, s, col = '#33566b') {
  c.strokeStyle = col; c.lineWidth = 2.6 * s; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - 13 * s, y);
  c.quadraticCurveTo(x - 5 * s, y - 8 * s, x, y);
  c.quadraticCurveTo(x + 5 * s, y - 8 * s, x + 13 * s, y);
  c.stroke();
}
function drawHarbor(c, v) {
  c.fillStyle = grad(c, 0, 262, [[0, '#6fa8cf'], [0.55, '#a8cbe0'], [0.85, '#f2d5a0'], [1, '#f7c98a']]);
  c.fillRect(0, 0, PANEL_W, 266);
  glow(c, 118, 92, 86, 'rgba(255,220,150,0.55)');
  circ(c, 118, 92, 30, '#ffdf9e');
  circ(c, 118, 92, 23, '#ffeec2');
  // clouds
  for (const [x, y, s] of [[210, 62, 1], [368, 44, 0.8], [452, 96, 0.7], [60, 150, 0.65]]) {
    ell(c, x, y, 44 * s, 15 * s, 'rgba(255,250,240,0.92)');
    ell(c, x - 26 * s, y + 5 * s, 28 * s, 11 * s, 'rgba(255,250,240,0.85)');
    ell(c, x + 28 * s, y + 5 * s, 30 * s, 12 * s, 'rgba(255,250,240,0.85)');
  }
  // gulls (DIFF 3 — an extra gull on the right)
  gull(c, 196, 118, 1); gull(c, 238, 96, 0.8); gull(c, 402, 138, 0.9); gull(c, 348, 168, 0.7);
  if (v) gull(c, 300, 84, 1.05);
  // far hills
  poly(c, [[0, 262], [0, 218], [90, 196], [190, 228], [280, 262]], '#5d84a0');
  poly(c, [[250, 262], [340, 214], [430, 238], [470, 262]], '#6d93ad');
  // sea
  c.fillStyle = grad(c, 258, 480, [[0, '#4d97ad'], [0.4, '#357d99'], [1, '#1f5d7d']]);
  c.fillRect(0, 258, PANEL_W, 222);
  const r = rng(4242);
  for (let i = 0; i < 90; i++) {
    const x = r() * PANEL_W, y = 268 + r() * 200, w = 12 + r() * 30;
    c.strokeStyle = `rgba(255,255,255,${0.10 + r() * 0.22})`;
    c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(x, y);
    c.quadraticCurveTo(x + w / 2, y - 4, x + w, y); c.stroke();
  }
  // sun glitter path
  for (let i = 0; i < 26; i++) {
    const y = 266 + i * 8, w = 16 + r() * 44;
    ell(c, 118 + (r() - 0.5) * 56, y, w / 2, 2.2, 'rgba(255,222,150,0.35)');
  }
  // lighthouse on rocks (DIFF 1 — stripe colour)
  poly(c, [[438, 300], [470, 262], [522, 262], [552, 300], [552, 330], [438, 330]], '#4c5a68');
  poly(c, [[452, 318], [486, 282], [520, 318]], '#5d6d7c');
  const stripe = v ? '#2e8f96' : '#d94f43';
  poly(c, [[478, 262], [484, 150], [512, 150], [518, 262]], '#f6efe0');
  c.save();
  c.beginPath(); c.moveTo(478, 262); c.lineTo(484, 150); c.lineTo(512, 150); c.lineTo(518, 262); c.closePath(); c.clip();
  c.fillStyle = stripe;
  c.fillRect(474, 176, 48, 22); c.fillRect(474, 222, 48, 22);
  c.restore();
  c.fillStyle = '#33566b'; c.fillRect(480, 132, 36, 20);
  glow(c, 498, 142, 40, 'rgba(255,230,160,0.5)');
  circ(c, 498, 142, 8, '#ffe9a8');
  poly(c, [[476, 134], [498, 114], [520, 134]], '#26455a');
  c.fillStyle = '#33566b'; rr(c, 491, 238, 14, 24, 6); c.fill();
  circ(c, 498, 206, 5, '#33566b');
  // harbor house (DIFF 6 — one window goes dark)
  c.fillStyle = '#e8dcc4'; c.fillRect(26, 196, 118, 76);
  poly(c, [[16, 200], [85, 158], [154, 200]], '#a34a3c');
  c.fillStyle = '#8a3d31'; c.fillRect(112, 166, 14, 26);
  const winLit = [true, true, true, true];
  if (v) winLit[2] = false;
  [[42, 214], [72, 214], [102, 214], [57, 242]].forEach(([x, y], i) => {
    c.fillStyle = winLit[i] ? '#ffca7a' : '#5d7484';
    rr(c, x, y, 20, 22, 3); c.fill();
    line(c, x + 10, y, x + 10, y + 22, '#7a5a40', 2.5);
  });
  c.fillStyle = '#5d4632'; rr(c, 104, 238, 24, 34, 4); c.fill();
  circ(c, 85, 186, 11, '#33566b'); // anchor sign disc
  c.strokeStyle = '#f2e3c2'; c.lineWidth = 2.6;
  c.beginPath(); c.moveTo(85, 179); c.lineTo(85, 193);
  c.moveTo(79, 188); c.quadraticCurveTo(85, 196, 91, 188); c.stroke();
  // distant ship on the horizon
  poly(c, [[392, 254], [436, 254], [428, 264], [400, 264]], '#33566b');
  line(c, 414, 254, 414, 228, '#33566b', 3);
  poly(c, [[417, 230], [417, 252], [432, 252]], 'rgba(246,239,224,0.9)');
  poly(c, [[411, 234], [411, 252], [400, 252]], 'rgba(232,217,184,0.9)');
  // sailboat (DIFF 2 — plain sail / striped sail)
  line(c, 168, 224, 168, 330, '#5d4632', 5);
  poly(c, [[174, 232], [174, 322], [226, 322]], '#f6efe0');
  c.save();
  c.beginPath(); c.moveTo(174, 232); c.lineTo(174, 322); c.lineTo(226, 322); c.closePath(); c.clip();
  if (v) { c.fillStyle = '#3fa7a0'; for (let y = 244; y < 326; y += 26) c.fillRect(170, y, 62, 12); }
  c.restore();
  poly(c, [[162, 244], [162, 322], [122, 322]], '#e8d9b8');
  poly(c, [[104, 326], [238, 326], [216, 356], [126, 356]], '#8a4a34');
  c.fillStyle = '#a85f42'; c.fillRect(104, 326, 134, 8);
  ell(c, 171, 362, 62, 6, 'rgba(255,255,255,0.25)');
  person(c, 196, 330, 0.55, '#31556e');
  // fishing boat with flag (DIFF 5 — flag shape)
  line(c, 332, 252, 332, 348, '#5d4632', 5);
  line(c, 332, 262, 292, 344, 'rgba(60,50,40,0.6)', 1.8);
  line(c, 332, 262, 376, 344, 'rgba(60,50,40,0.6)', 1.8);
  if (!v) poly(c, [[332, 252], [360, 260], [332, 270]], '#e2483d');
  else { c.fillStyle = '#e2483d'; c.fillRect(332, 252, 26, 17); }
  poly(c, [[272, 348], [398, 348], [374, 382], [294, 382]], '#2e6e7e');
  c.fillStyle = '#f2b544'; c.fillRect(272, 348, 126, 8);
  c.fillStyle = '#e8dcc4'; rr(c, 306, 318, 44, 30, 4); c.fill();
  c.fillStyle = '#33566b'; rr(c, 314, 326, 12, 12, 2); c.fill(); rr(c, 332, 326, 12, 12, 2); c.fill();
  for (const fx of [368, 382]) { circ(c, fx, 340, 8, '#c9d6da'); poly(c, [[fx + 7, 340], [fx + 15, 334], [fx + 15, 346]], '#9fb6bd'); }
  ell(c, 335, 388, 66, 6, 'rgba(255,255,255,0.22)');
  // buoy (DIFF 4 — colour)
  ell(c, 92, 428, 26, 6, 'rgba(255,255,255,0.3)');
  poly(c, [[78, 426], [106, 426], [99, 398], [85, 398]], v ? '#2e9e6b' : '#d94f43');
  c.fillStyle = '#f6efe0'; c.fillRect(81, 410, 22, 8);
  circ(c, 92, 394, 6, '#f2b544');
  line(c, 92, 398, 92, 400, '#5d4632', 3);
  // rowboat foreground
  poly(c, [[196, 434], [316, 434], [292, 462], [218, 462]], '#7a4b36');
  c.fillStyle = '#96603f'; c.fillRect(196, 434, 120, 7);
  line(c, 238, 436, 206, 408, '#8a6a48', 5);
  ell(c, 262, 448, 16, 7, '#c9d6da');
  cat(c, 288, 434, 0.7, '#3a3f4a');
  // pier, bottom right (DIFF 7 — the leaning anchor)
  poly(c, [[368, 480], [560, 480], [560, 404], [428, 428]], '#8a6a48');
  for (let i = 0; i < 6; i++) line(c, 400 + i * 30, 474 - i * 4, 452 + i * 24, 420 - i * 3, 'rgba(80,55,32,0.55)', 3);
  for (const px of [428, 486, 540]) { c.fillStyle = '#5d4632'; c.fillRect(px, 420, 12, 60); }
  c.fillStyle = '#a8763e'; c.fillRect(452, 396, 46, 36);
  line(c, 452, 396, 498, 432, '#7d5626', 4); line(c, 498, 396, 452, 432, '#7d5626', 4);
  ell(c, 524, 404, 17, 20, '#7a4b36'); ell(c, 524, 386, 17, 6, '#96603f');
  c.strokeStyle = '#c9a86a'; c.lineWidth = 4;
  c.beginPath(); c.ellipse(414, 452, 20, 8, 0, 0, Math.PI * 2); c.stroke();
  c.beginPath(); c.ellipse(414, 452, 12, 5, 0, 0, Math.PI * 2); c.stroke();
  if (!v) {
    c.strokeStyle = '#3c4a56'; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(438, 398); c.lineTo(438, 446); c.stroke();
    c.beginPath(); c.moveTo(420, 410); c.lineTo(456, 410); c.stroke();
    c.beginPath(); c.moveTo(418, 428); c.quadraticCurveTo(438, 456, 458, 428); c.stroke();
    circ(c, 438, 392, 7, '#3c4a56'); circ(c, 438, 392, 3.5, '#8a6a48');
  }
  gull(c, 530, 368, 0.9, '#26455a');
  ell(c, 530, 380, 12, 7, '#f6efe0');
}

// =====================================================================
// Scene 3 — Tea-House Garden
// =====================================================================
function bamboo(c, x, top, h, w, col = '#4e8f5a') {
  c.fillStyle = col; c.fillRect(x - w / 2, top, w, h);
  c.fillStyle = 'rgba(255,255,255,0.20)'; c.fillRect(x - w / 2, top, w * 0.34, h);
  c.fillStyle = 'rgba(30,70,40,0.55)';
  for (let y = top + 34; y < top + h - 8; y += 42) c.fillRect(x - w / 2, y, w, 4);
  // leaf sprays
  c.strokeStyle = '#5da368'; c.lineWidth = 3.4; c.lineCap = 'round';
  const r = rng(Math.floor(x * 7 + top));
  for (let i = 0; i < 9; i++) {
    const ly = top + 8 + r() * h * 0.42, dir = r() > 0.5 ? 1 : -1, len = 26 + r() * 30;
    c.beginPath(); c.moveTo(x, ly);
    c.quadraticCurveTo(x + dir * len * 0.6, ly - 12, x + dir * len, ly + 4 + r() * 10);
    c.stroke();
  }
}
function koi(c, x, y, s, ang, body, spot) {
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
  ell(c, 0, 0, 24, 9, body);
  poly(c, [[-22, 0], [-36, -11], [-33, 0], [-36, 11]], body);
  ell(c, 6, -2, 9, 5.5, spot);
  ell(c, -8, 3, 6, 4, spot);
  circ(c, 17, -3, 2, '#22303a');
  c.restore();
}
function drawGarden(c, v) {
  c.fillStyle = grad(c, 0, 300, [[0, '#bfe0d2'], [0.6, '#e6efce'], [1, '#f7ecd0']]);
  c.fillRect(0, 0, PANEL_W, 320);
  glow(c, 496, 58, 70, 'rgba(255,240,190,0.6)');
  circ(c, 496, 58, 24, '#fff3cf');
  // far bamboo hill
  poly(c, [[0, 300], [0, 210], [120, 168], [300, 196], [440, 160], [560, 206], [560, 300]], '#8fbc8a');
  poly(c, [[0, 300], [0, 248], [180, 216], [380, 240], [560, 252], [560, 300]], '#76a874');
  // bamboo groves at both edges (DIFF 6 — one stalk fewer on the right)
  bamboo(c, 22, 60, 300, 13); bamboo(c, 48, 96, 264, 10, '#5da368');
  bamboo(c, 540, 52, 310, 13); bamboo(c, 516, 92, 268, 10, '#5da368');
  if (!v) bamboo(c, 490, 128, 232, 9, '#6cb276');
  // tea house
  c.fillStyle = '#f3e8d2'; c.fillRect(128, 196, 232, 138);
  c.fillStyle = '#e6d6b8'; c.fillRect(128, 300, 232, 34);
  for (const px of [128, 182, 306, 352]) { c.fillStyle = '#6e4a30'; c.fillRect(px, 196, 9, 138); }
  poly(c, [[104, 202], [244, 138], [384, 202], [362, 202], [244, 154], [126, 202]], '#4a5d68');
  for (let i = 0; i < 9; i++) line(c, 140 + i * 26, 196 - Math.abs(i - 4) * -2, 244 + (i - 4) * 13, 152, 'rgba(255,255,255,0.16)', 3);
  line(c, 104, 202, 384, 202, '#37474f', 6);
  circ(c, 244, 140, 7, '#37474f');
  // shoji windows
  for (const wx of [146, 316]) {
    c.fillStyle = '#fdf6e0'; rr(c, wx, 222, 34, 62, 3); c.fill();
    c.strokeStyle = '#8a6a48'; c.lineWidth = 2.5; rr(c, wx, 222, 34, 62, 3); c.stroke();
    line(c, wx + 17, 222, wx + 17, 284, '#8a6a48', 2);
    line(c, wx, 243, wx + 34, 243, '#8a6a48', 2);
    line(c, wx, 264, wx + 34, 264, '#8a6a48', 2);
  }
  // doorway with noren curtain (DIFF 4 — emblem shape)
  c.fillStyle = '#4a3828'; c.fillRect(204, 214, 80, 120);
  for (let i = 0; i < 3; i++) {
    c.fillStyle = i % 2 ? '#33566b' : '#3d6580';
    c.fillRect(206 + i * 26, 214, 24, 52);
  }
  if (!v) { circ(c, 244, 238, 11, '#f3e8d2'); circ(c, 244, 238, 6, '#33566b'); }
  else poly(c, [[244, 226], [256, 238], [244, 250], [232, 238]], '#f3e8d2');
  glow(c, 244, 300, 40, 'rgba(255,205,120,0.30)');
  lantern(c, 196, 226, 12, '#f2e3c2', '#ffca7a');
  lantern(c, 292, 226, 12, '#f2e3c2', '#ffca7a');
  // veranda deck + tea set (DIFF 7 — cup count)
  c.fillStyle = '#8a6a48'; c.fillRect(112, 334, 264, 14);
  for (let x = 118; x < 376; x += 24) line(c, x, 334, x, 348, 'rgba(70,48,28,0.6)', 3);
  c.fillStyle = '#6e4a30'; c.fillRect(128, 348, 10, 26); c.fillRect(350, 348, 10, 26);
  ell(c, 316, 333, 44, 7, '#5d4632'); // tray
  ell(c, 292, 320, 16, 13, '#7c4a3a'); // teapot
  circ(c, 292, 308, 5, '#5d3628');
  line(c, 306, 317, 320, 310, '#7c4a3a', 6);
  c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 2.6;
  c.beginPath(); c.moveTo(292, 300); c.bezierCurveTo(285, 289, 299, 283, 292, 272); c.stroke();
  const cups = v ? 3 : 2;
  for (let i = 0; i < cups; i++) {
    const cx = 322 + i * 19;
    poly(c, [[cx - 8, 319], [cx + 8, 319], [cx + 5.5, 332], [cx - 5.5, 332]], '#2e6e7e');
    c.fillStyle = '#f3e8d2'; c.fillRect(cx - 7, 324, 14, 3);
    ell(c, cx, 319, 8, 3, '#7fae6b');
  }
  cat(c, 152, 334, 0.8, '#8a6a52'); // sleeping guest on the deck
  // maple tree (DIFF 1 — one cluster turns amber)
  c.strokeStyle = '#5d4030'; c.lineWidth = 11; c.lineCap = 'round';
  c.beginPath(); c.moveTo(84, 348); c.quadraticCurveTo(78, 268, 66, 196); c.stroke();
  c.lineWidth = 7;
  c.beginPath(); c.moveTo(72, 240); c.quadraticCurveTo(42, 206, 30, 168); c.stroke();
  c.beginPath(); c.moveTo(70, 222); c.quadraticCurveTo(104, 196, 128, 172); c.stroke();
  const clusters = [
    [52, 150, 40, '#c94f43'], [104, 138, 36, '#d96a4a'], [78, 108, 42, null],
    [34, 196, 30, '#b8433a'], [124, 182, 30, '#c94f43'], [78, 168, 34, '#d96a4a'],
  ];
  for (const [x, y, r, col] of clusters) {
    const fill = col ?? (v ? '#e8a13a' : '#c94f43');
    ell(c, x, y, r, r * 0.72, fill);
    ell(c, x - r * 0.3, y - r * 0.28, r * 0.55, r * 0.4, 'rgba(255,220,180,0.28)');
  }
  const r = rng(31);
  for (let i = 0; i < 16; i++) { // falling leaves
    ell(c, 30 + r() * 150, 190 + r() * 150, 4.5, 2.6, r() > 0.5 ? '#c94f43' : '#e8a13a');
  }
  // ground & pond
  c.fillStyle = grad(c, 340, 480, [[0, '#7fae6b'], [1, '#5d8f52']]);
  c.fillRect(0, 340, PANEL_W, 140);
  ell(c, 280, 428, 252, 62, '#3d7d8c');
  ell(c, 280, 424, 238, 55, '#4d97a8');
  ell(c, 280, 420, 210, 46, '#5da8b8');
  for (let i = 0; i < 22; i++) {
    const x = 70 + r() * 420, y = 392 + r() * 66;
    c.strokeStyle = 'rgba(255,255,255,0.28)'; c.lineWidth = 2.2;
    c.beginPath(); c.ellipse(x, y, 12 + r() * 18, 3.6, 0, 0, Math.PI * 2); c.stroke();
  }
  // lily pads & lotus
  for (const [x, y, s] of [[128, 408, 1], [420, 442, 1.15], [356, 402, 0.8], [196, 452, 0.9]]) {
    ell(c, x, y, 24 * s, 9 * s, '#4e8f5a');
    poly(c, [[x, y], [x + 22 * s, y - 5 * s], [x + 22 * s, y + 4 * s]], '#5da8b8');
  }
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    ell(c, 420 + Math.cos(a) * 8, 434 + Math.sin(a) * 4, 7, 5, '#f2a7c3');
  }
  circ(c, 420, 434, 4.5, '#ffd76a');
  // koi (DIFF 2 — the big koi's colour)
  koi(c, 286, 416, 1.05, -0.25, v ? '#f6efe0' : '#e8763a', v ? '#e8763a' : '#f6efe0');
  koi(c, 168, 430, 0.8, 0.5, '#f6efe0', '#d94f43');
  koi(c, 392, 420, 0.72, 2.7, '#e8b13a', '#f6efe0');
  // arched bridge, right
  c.strokeStyle = '#a34a3c'; c.lineWidth = 13;
  c.beginPath(); c.arc(478, 436, 74, Math.PI * 1.12, Math.PI * 1.88); c.stroke();
  c.strokeStyle = '#8a3d31'; c.lineWidth = 5;
  c.beginPath(); c.arc(478, 436, 92, Math.PI * 1.14, Math.PI * 1.86); c.stroke();
  for (let i = 0; i < 5; i++) {
    const a = Math.PI * (1.2 + i * 0.15);
    line(c, 478 + Math.cos(a) * 80, 436 + Math.sin(a) * 80, 478 + Math.cos(a) * 94, 436 + Math.sin(a) * 94, '#8a3d31', 5);
  }
  // stone lantern (DIFF 3 — lit / dark)
  c.fillStyle = '#8d99a2';
  c.fillRect(458, 352, 16, 34);
  rr(c, 448, 322, 36, 30, 4); c.fill();
  poly(c, [[442, 324], [466, 302], [490, 324]], '#77858f');
  circ(c, 466, 300, 5, '#77858f');
  ell(c, 466, 390, 24, 7, '#77858f');
  if (!v) { glow(c, 466, 337, 34, 'rgba(255,205,120,0.55)'); rr(c, 457, 330, 18, 15, 3); c.fillStyle = '#ffca7a'; c.fill(); }
  else { rr(c, 457, 330, 18, 15, 3); c.fillStyle = '#4c5a63'; c.fill(); }
  // stepping stones + frog (DIFF 5)
  for (const [x, y, s] of [[92, 448, 1.1], [150, 462, 1], [216, 470, 0.9], [470, 466, 1]]) {
    ell(c, x, y, 30 * s, 10 * s, '#9aa7ad');
    ell(c, x - 6, y - 3, 18 * s, 6 * s, '#b4c0c6');
  }
  if (!v) {
    ell(c, 138, 436, 13, 9, '#5da368');
    circ(c, 130, 428, 5, '#5da368'); circ(c, 146, 428, 5, '#5da368');
    circ(c, 130, 427, 2.2, '#22303a'); circ(c, 146, 427, 2.2, '#22303a');
    ell(c, 138, 440, 8, 5, '#cfe8c8');
  }
  // iris flowers & grass
  for (const [x, y] of [[52, 392], [74, 404], [512, 398], [36, 420]]) {
    line(c, x, y + 26, x, y, '#4e8f5a', 3.5);
    for (let i = 0; i < 3; i++) ell(c, x + (i - 1) * 7, y - 4 - (i === 1 ? 5 : 0), 5.5, 8, '#7c6cd6');
    circ(c, x, y - 2, 3, '#ffd76a');
  }
  const r2 = rng(55);
  c.strokeStyle = '#4e8f5a'; c.lineWidth = 2.6;
  for (let i = 0; i < 60; i++) {
    const x = r2() * PANEL_W, y = 356 + r2() * 40;
    if (x > 110 && x < 380 && y < 380) continue;
    c.beginPath(); c.moveTo(x, y + 14);
    c.quadraticCurveTo(x + 3, y, x + (r2() - 0.5) * 12, y - 8 - r2() * 8); c.stroke();
  }
  // dragonfly
  ell(c, 398, 300, 16, 3.4, '#3fa7a0');
  ell(c, 392, 292, 13, 4.5, 'rgba(220,245,250,0.75)');
  ell(c, 404, 292, 13, 4.5, 'rgba(220,245,250,0.75)');
  circ(c, 414, 300, 4, '#2e7f86');
  // wind chime under the eave
  line(c, 368, 202, 368, 224, '#5d4632', 2);
  ell(c, 368, 232, 9, 11, 'rgba(168,216,234,0.85)');
  c.fillStyle = '#f2a7c3'; c.fillRect(364, 243, 8, 20);
}

export const LEVELS = [
  {
    id: 'festival',
    name: 'Lantern Festival Street',
    sub: 'Scene 1 · dusk',
    time: 180,
    draw: drawFestival,
    diffs: [
      { x: 492, y: 64, label: 'the moon turns crescent' },
      { x: 84, y: 112, label: 'the big gate lantern changes colour' },
      { x: 468, y: 212, label: 'a gold dot leaves the sign' },
      { x: 132, y: 382, label: 'the barrel cat has wandered off' },
      { x: 112, y: 300, label: 'the stall awning pattern changes' },
      { x: 246, y: 214, label: 'a lantern is missing from the string' },
      { x: 468, y: 348, label: "the child's balloon changes colour" },
    ],
  },
  {
    id: 'harbor',
    name: 'Dawn Harbor',
    sub: 'Scene 2 · first light',
    time: 180,
    draw: drawHarbor,
    diffs: [
      { x: 498, y: 198, label: 'the lighthouse stripes change colour' },
      { x: 196, y: 286, label: 'the sail gains stripes' },
      { x: 300, y: 84, label: 'an extra gull joins the sky' },
      { x: 92, y: 410, label: 'the buoy changes colour' },
      { x: 346, y: 261, label: 'the boat flag changes shape' },
      { x: 112, y: 225, label: 'a harbor window goes dark' },
      { x: 438, y: 422, label: 'the leaning anchor is gone' },
    ],
  },
  {
    id: 'garden',
    name: 'Tea-House Garden',
    sub: 'Scene 3 · morning',
    time: 180,
    draw: drawGarden,
    diffs: [
      { x: 78, y: 108, label: 'a maple cluster turns amber' },
      { x: 286, y: 416, label: 'the big koi changes colour' },
      { x: 466, y: 337, label: 'the stone lantern goes dark' },
      { x: 244, y: 238, label: 'the noren emblem changes shape' },
      { x: 138, y: 436, label: 'the frog has hopped away' },
      { x: 490, y: 190, label: 'a bamboo stalk is missing' },
      { x: 341, y: 325, label: 'an extra teacup appears' },
    ],
  },
];

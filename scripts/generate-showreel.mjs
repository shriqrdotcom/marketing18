import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ffmpegPath = require("ffmpeg-static");

const WIDTH = 1280;
const HEIGHT = 720;
const FPS = 30;
const DURATION_SEC = 8;
const TOTAL_FRAMES = FPS * DURATION_SEC;
const OUT_DIR = path.resolve(process.cwd(), "public", "videos");
const OUT_FILE = path.join(OUT_DIR, "showreel.mp4");

function findChromeBinary() {
  const candidates = [
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\BraveSoftware\\Brave-Browser\\Application\\brave.exe",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  throw new Error("No Chromium-based browser executable found.");
}

function buildRendererHtml() {
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  html, body { margin: 0; padding: 0; width: ${WIDTH}px; height: ${HEIGHT}px; overflow: hidden; background: #0A0B14; }
  canvas { display: block; width: ${WIDTH}px; height: ${HEIGHT}px; }
</style>
</head>
<body>
<canvas id="c" width="${WIDTH}" height="${HEIGHT}"></canvas>
<script>
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d', { alpha: false });
const W = ${WIDTH};
const H = ${HEIGHT};

// Deterministic PRNG
function mulberry32(seed) {
  let a = seed >>> 0;
  return function() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rngStars = mulberry32(4219);
const stars = Array.from({ length: 420 }, () => {
  const big = rngStars() > 0.94;
  return {
    x: rngStars(),
    y: rngStars(),
    r: big ? 1.4 + rngStars() * 1.4 : 0.4 + rngStars() * 0.95,
    a: big ? 0.6 + rngStars() * 0.4 : 0.25 + rngStars() * 0.65,
    twinklePhase: rngStars() * Math.PI * 2,
    twinkleSpeed: 1 + Math.floor(rngStars() * 3),
    hue: rngStars() < 0.45 ? 'warm' : (rngStars() < 0.78 ? 'white' : 'violet'),
    halo: big,
  };
});

const rngStars2 = mulberry32(9907);
const stars2 = Array.from({ length: 340 }, () => {
  const big = rngStars2() > 0.95;
  return {
    x: rngStars2(),
    y: rngStars2(),
    r: big ? 1.3 + rngStars2() * 1.2 : 0.35 + rngStars2() * 0.85,
    a: big ? 0.55 + rngStars2() * 0.45 : 0.22 + rngStars2() * 0.62,
    twinklePhase: rngStars2() * Math.PI * 2,
    twinkleSpeed: 1 + Math.floor(rngStars2() * 2),
    hue: rngStars2() < 0.4 ? 'rose' : (rngStars2() < 0.75 ? 'white' : 'amber'),
    halo: big,
  };
});

const rngPoly = mulberry32(7331);
const SIDES = 7;
const polyAngles = Array.from({ length: SIDES }, (_, i) => {
  const base = (i / SIDES) * Math.PI * 2;
  return base + (rngPoly() - 0.5) * 0.32;
});
const polyRadii = Array.from({ length: SIDES }, () => 0.78 + rngPoly() * 0.44);

const rngPlume = mulberry32(31415);
const plumeParticles = Array.from({ length: 90 }, () => ({
  offset: rngPlume(),
  spread: (rngPlume() - 0.5) * 2,
  size: 2 + rngPlume() * 8,
  speed: 1 + Math.floor(rngPlume() * 2),
  wobble: rngPlume() * Math.PI * 2,
}));

function roundRectPath(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawFinishPill(x, y, w, h) {
  ctx.save();
  roundRectPath(x, y, w, h, h / 2);
  const g = ctx.createLinearGradient(x, y, x + w, y);
  g.addColorStop(0, '#3D4BFF');
  g.addColorStop(1, '#5868FF');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '600 9px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Finish', x + w / 2, y + h / 2 + 0.5);
  ctx.restore();
}

function drawMiniCircleIcon(x, y, r, symbol) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(20, 18, 34, 0.72)';
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 1.2;
  if (symbol === 'dots') {
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.arc(x + i * 2.7, y, 0.9, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (symbol === 'bolt') {
    ctx.beginPath();
    ctx.moveTo(x + 1, y - 3.5);
    ctx.lineTo(x - 2, y + 0.5);
    ctx.lineTo(x + 0.3, y + 0.5);
    ctx.lineTo(x - 1, y + 3.5);
    ctx.lineTo(x + 2, y - 0.5);
    ctx.lineTo(x - 0.3, y - 0.5);
    ctx.closePath();
    ctx.fill();
  } else if (symbol === 'sun') {
    ctx.beginPath();
    ctx.arc(x, y, 2.2, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(x, y, 2.5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fill();
  }
  ctx.restore();
}

function drawHandBadge(x, y) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(x, y + 1, 5.2, Math.PI * 0.1, Math.PI * 1.15);
  ctx.stroke();
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(x + i * 2.6, y - 1);
    ctx.lineTo(x + i * 2.6, y - 5.5 + Math.abs(i) * 0.8);
    ctx.stroke();
  }
  ctx.restore();
}

function drawStarFieldPanel(x, y, w, h, starList, t, variant) {
  ctx.save();
  roundRectPath(x, y, w, h, 14);
  ctx.clip();

  const bg = ctx.createRadialGradient(
    x + w * (0.35 + 0.08 * Math.sin(t * Math.PI * 2)),
    y + h * 0.45,
    10,
    x + w * 0.5,
    y + h * 0.5,
    Math.max(w, h) * 0.85
  );
  if (variant === 'warm') {
    bg.addColorStop(0, '#2A1614');
    bg.addColorStop(0.55, '#130D14');
    bg.addColorStop(1, '#08060B');
  } else {
    bg.addColorStop(0, '#22152E');
    bg.addColorStop(0.55, '#100C18');
    bg.addColorStop(1, '#07060C');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);

  // Subtle nebula dust clouds
  const n1 = ctx.createRadialGradient(x + w * 0.25, y + h * 0.65, 5, x + w * 0.25, y + h * 0.65, w * 0.55);
  n1.addColorStop(0, variant === 'warm' ? 'rgba(204, 118, 72, 0.22)' : 'rgba(130, 82, 198, 0.22)');
  n1.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = n1;
  ctx.fillRect(x, y, w, h);

  const n2 = ctx.createRadialGradient(x + w * 0.72, y + h * 0.28, 5, x + w * 0.72, y + h * 0.28, w * 0.45);
  n2.addColorStop(0, variant === 'warm' ? 'rgba(245, 200, 145, 0.14)' : 'rgba(210, 120, 185, 0.16)');
  n2.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = n2;
  ctx.fillRect(x, y, w, h);

  // Stars
  const driftX = Math.sin(t * Math.PI * 2) * 18;
  const driftY = Math.cos(t * Math.PI * 2) * 12;
  for (const s of starList) {
    const sx = x + ((s.x * w + driftX * (s.r * 0.5) + w * 2) % w);
    const sy = y + ((s.y * h + driftY * (s.r * 0.4) + h * 2) % h);
    const twinkle = 0.55 + 0.45 * Math.sin(t * Math.PI * 2 * s.twinkleSpeed + s.twinklePhase);
    const alpha = s.a * twinkle;
    const color = s.hue === 'warm'
      ? \`rgba(255, 212, 152, \${alpha})\`
      : s.hue === 'rose'
        ? \`rgba(255, 190, 224, \${alpha})\`
        : s.hue === 'amber'
          ? \`rgba(255, 184, 120, \${alpha})\`
          : s.hue === 'violet'
            ? \`rgba(202, 178, 255, \${alpha})\`
            : \`rgba(255, 255, 255, \${alpha})\`;

    if (s.halo) {
      const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, s.r * 3.8);
      sg.addColorStop(0, color);
      sg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(sx, sy, s.r * 3.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle top chrome
  drawHandBadge(x + 24, y + 24);
  drawMiniCircleIcon(x + w - 102, y + 22, 9.5, 'dots');
  drawMiniCircleIcon(x + w - 78, y + 22, 9.5, 'bolt');
  drawFinishPill(x + w - 62, y + 12, 48, 20);

  // Left vertical tiny controls
  if (variant === 'warm') {
    for (let i = 0; i < 4; i++) {
      drawMiniCircleIcon(x + 24, y + h * 0.42 + i * 26, 8.5, i === 1 ? 'sun' : 'dot');
    }
  }

  ctx.restore();
  roundRectPath(x, y, w, h, 14);
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 1;
  ctx.stroke();
}

function drawGlossyPinkPanel(x, y, w, h, t) {
  ctx.save();
  roundRectPath(x, y, w, h, 14);
  ctx.clip();

  const bg = ctx.createLinearGradient(x, y, x + w, y + h);
  bg.addColorStop(0, '#E3B0D0');
  bg.addColorStop(0.45, '#C880B3');
  bg.addColorStop(0.85, '#9B588E');
  bg.addColorStop(1, '#683963');
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);

  // Studio softbox highlights
  const hl = ctx.createRadialGradient(x + w * 0.65, y + h * 0.25, 10, x + w * 0.65, y + h * 0.25, w * 0.75);
  hl.addColorStop(0, 'rgba(255, 232, 246, 0.55)');
  hl.addColorStop(0.5, 'rgba(232, 165, 212, 0.2)');
  hl.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = hl;
  ctx.fillRect(x, y, w, h);

  const shadow = ctx.createRadialGradient(x + w * 0.22, y + h * 0.85, 5, x + w * 0.22, y + h * 0.85, w * 0.6);
  shadow.addColorStop(0, 'rgba(42, 16, 48, 0.45)');
  shadow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = shadow;
  ctx.fillRect(x, y, w, h);

  // Floating glossy pearl spheres
  const phase = t * Math.PI * 2;
  const spheres = [
    { cx: 0.48, cy: 0.14 + Math.sin(phase) * 0.04, r: 30 },
    { cx: 0.60, cy: 0.80 + Math.cos(phase) * 0.05, r: 32 },
    { cx: 0.34, cy: 0.50 + Math.sin(phase + 1.8) * 0.06, r: 10 },
    { cx: 0.78, cy: 0.42 + Math.cos(phase + 0.9) * 0.04, r: 18 },
  ];

  for (const s of spheres) {
    const sx = x + w * s.cx;
    const sy = y + h * s.cy;
    const sr = s.r;

    // Soft drop shadow / reflection halo
    ctx.save();
    ctx.beginPath();
    ctx.arc(sx - 3, sy + 10, sr * 1.15, 0, Math.PI * 2);
    const sh = ctx.createRadialGradient(sx - 3, sy + 10, sr * 0.2, sx - 3, sy + 10, sr * 1.15);
    sh.addColorStop(0, 'rgba(84, 34, 72, 0.32)');
    sh.addColorStop(1, 'rgba(84, 34, 72, 0)');
    ctx.fillStyle = sh;
    ctx.fill();
    ctx.restore();

    // Sphere body
    const sg = ctx.createRadialGradient(sx - sr * 0.32, sy - sr * 0.36, sr * 0.08, sx, sy, sr);
    sg.addColorStop(0, '#FFF4F9');
    sg.addColorStop(0.28, '#EBC0D1');
    sg.addColorStop(0.68, '#B88498');
    sg.addColorStop(1, '#784D63');
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fillStyle = sg;
    ctx.fill();

    // Crisp rim specular highlight
    ctx.beginPath();
    ctx.ellipse(sx - sr * 0.3, sy - sr * 0.35, sr * 0.26, sr * 0.14, -0.65, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    ctx.fill();

    // Subtle bottom bounce light
    ctx.beginPath();
    ctx.ellipse(sx + sr * 0.15, sy + sr * 0.55, sr * 0.42, sr * 0.18, 0.2, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 210, 238, 0.22)';
    ctx.fill();
  }

  // Minimal left vertical toolbar
  const barX = x + 30;
  const barTop = y + 104;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.arc(barX, barTop + i * 28, 7.5, 0, Math.PI * 2);
    ctx.fillStyle = i === 4 ? 'rgba(255,255,255,0.88)' : 'rgba(255,255,255,0.24)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(barX, barTop + i * 28, 3, 0, Math.PI * 2);
    ctx.fillStyle = i === 4 ? '#34243B' : 'rgba(255,255,255,0.8)';
    ctx.fill();
  }
  drawHandBadge(x + 22, y + 24);

  ctx.restore();
  roundRectPath(x, y, w, h, 14);
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 1;
  ctx.stroke();
}

function drawSliderPanel(x, y, w, h, t) {
  ctx.save();
  roundRectPath(x, y, w, h, 14);
  ctx.clip();

  const bg = ctx.createLinearGradient(x, y, x + w, y + h);
  bg.addColorStop(0, '#100C1E');
  bg.addColorStop(0.5, '#1D1432');
  bg.addColorStop(1, '#0C0916');
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);

  // Faint glow stars
  for (let i = 0; i < 40; i++) {
    const sx = x + ((i * 73) % w);
    const sy = y + ((i * 41) % h);
    ctx.fillStyle = \`rgba(200, 175, 255, \${0.2 + (i % 5) * 0.1})\`;
    ctx.beginPath();
    ctx.arc(sx, sy, 1 + (i % 2) * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Floating glass slider card near bottom of this upper panel
  const cardW = 240;
  const cardH = 56;
  const cx = x + 64;
  const cy = y + h - cardH - 22;
  roundRectPath(cx, cy, cardW, cardH, 14);
  ctx.fillStyle = 'rgba(22, 20, 36, 0.78)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 1;
  ctx.stroke();

  const labels = ['Intensity', 'Speed', 'Variation'];
  ctx.font = '500 9px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  labels.forEach((lbl, i) => {
    ctx.fillStyle = i === 2 ? '#FFFFFF' : 'rgba(255,255,255,0.52)';
    ctx.fillText(lbl, cx + 62 + i * 58, cy + 16);
  });

  // Slider track
  const tx = cx + 22;
  const ty = cy + 38;
  const tw = cardW - 44;
  const progress = 0.52 + 0.24 * Math.sin(t * Math.PI * 2);
  roundRectPath(tx, ty - 2, tw, 4, 2);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fill();
  roundRectPath(tx, ty - 2, tw * progress, 4, 2);
  const tg = ctx.createLinearGradient(tx, ty, tx + tw, ty);
  tg.addColorStop(0, '#5A6CFF');
  tg.addColorStop(1, '#A47AFF');
  ctx.fillStyle = tg;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(tx + tw * progress, ty, 5.5, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();

  ctx.restore();
  roundRectPath(x, y, w, h, 14);
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 1;
  ctx.stroke();
}

function drawGlassBadge(cx, cy, size, rot, t) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);

  // Outer glow
  const glow = ctx.createRadialGradient(0, 0, size * 0.2, 0, 0, size * 1.45);
  glow.addColorStop(0, 'rgba(182, 145, 255, 0.36)');
  glow.addColorStop(0.6, 'rgba(120, 210, 255, 0.12)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, size * 1.45, 0, Math.PI * 2);
  ctx.fill();

  // Glass pentagon/diamond rounded shape
  roundRectPath(-size * 0.62, -size * 0.62, size * 1.24, size * 1.24, size * 0.34);
  const body = ctx.createLinearGradient(-size * 0.6, -size * 0.6, size * 0.6, size * 0.6);
  body.addColorStop(0, 'rgba(235, 210, 255, 0.36)');
  body.addColorStop(0.5, 'rgba(110, 82, 168, 0.26)');
  body.addColorStop(1, 'rgba(115, 232, 224, 0.32)');
  ctx.fillStyle = body;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(255, 240, 255, 0.52)';
  ctx.stroke();

  // Fluffy cloud glyph inside
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.beginPath();
  ctx.arc(-size * 0.18, size * 0.08, size * 0.22, 0, Math.PI * 2);
  ctx.arc(size * 0.06, -size * 0.06, size * 0.27, 0, Math.PI * 2);
  ctx.arc(size * 0.25, size * 0.1, size * 0.19, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawHeroTunnelPanel(x, y, w, h, t) {
  ctx.save();
  roundRectPath(x, y, w, h, 16);
  ctx.clip();

  // Deep cosmic purple void
  const bg = ctx.createRadialGradient(x + w * 0.5, y + h * 0.42, 20, x + w * 0.5, y + h * 0.5, w * 0.72);
  bg.addColorStop(0, '#3D157A');
  bg.addColorStop(0.45, '#1D0A40');
  bg.addColorStop(0.85, '#0B041A');
  bg.addColorStop(1, '#06020E');
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);

  // Secondary violet haze glows
  const hz1 = ctx.createRadialGradient(x + w * 0.16, y + h * 0.18, 10, x + w * 0.16, y + h * 0.18, w * 0.42);
  hz1.addColorStop(0, 'rgba(132, 48, 255, 0.42)');
  hz1.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = hz1;
  ctx.fillRect(x, y, w, h);

  const hz2 = ctx.createRadialGradient(x + w * 0.85, y + h * 0.24, 10, x + w * 0.85, y + h * 0.24, w * 0.38);
  hz2.addColorStop(0, 'rgba(92, 66, 255, 0.38)');
  hz2.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = hz2;
  ctx.fillRect(x, y, w, h);

  // Perspective polygonal wireframe tunnel (seamlessly zooming forward!)
  const vx = x + w * 0.52 + Math.sin(t * Math.PI * 2) * 18;
  const vy = y + h * 0.44 + Math.cos(t * Math.PI * 2) * 12;
  const RINGS = 10;
  const twistBase = Math.sin(t * Math.PI * 2) * 0.12;

  const ringPoints = [];
  for (let i = 0; i < RINGS; i++) {
    const raw = (i + t * 2) % RINGS;
    const depth = raw / RINGS; // 0 = far, 1 = close
    const scale = Math.pow(depth, 1.55) * 1.38;
    const rx = w * 0.48 * scale + 18;
    const ry = h * 0.54 * scale + 14;
    const twist = twistBase + depth * 0.48;
    const pts = polyAngles.map((ang, k) => ({
      px: vx + Math.cos(ang + twist) * rx * polyRadii[k],
      py: vy + Math.sin(ang + twist) * ry * polyRadii[k],
    }));
    ringPoints.push({ depth, pts });
  }
  ringPoints.sort((a, b) => a.depth - b.depth);

  // Additive neon lines
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  // Radial tunnel spokes connecting rings
  for (let r = 0; r < ringPoints.length - 1; r++) {
    const a = ringPoints[r];
    const b = ringPoints[r + 1];
    const alpha = Math.min(0.65, a.depth * 0.72 + 0.08);
    ctx.strokeStyle = \`rgba(155, 86, 255, \${alpha * 0.65})\`;
    ctx.lineWidth = 1.1;
    for (let k = 0; k < SIDES; k++) {
      ctx.beginPath();
      ctx.moveTo(a.pts[k].px, a.pts[k].py);
      ctx.lineTo(b.pts[k].px, b.pts[k].py);
      ctx.stroke();
    }
  }

  // Polygon rings with crisp bright core + outer bloom
  for (const ring of ringPoints) {
    const alpha = Math.min(0.95, 0.14 + ring.depth * 0.85);
    ctx.beginPath();
    ring.pts.forEach((p, k) => (k === 0 ? ctx.moveTo(p.px, p.py) : ctx.lineTo(p.px, p.py)));
    ctx.closePath();

    // Bloom pass
    ctx.strokeStyle = \`rgba(164, 72, 255, \${alpha * 0.38})\`;
    ctx.lineWidth = 5 + ring.depth * 4;
    ctx.stroke();

    // Bright core pass
    ctx.strokeStyle = \`rgba(232, 168, 255, \${alpha * 0.9})\`;
    ctx.lineWidth = 1.2 + ring.depth * 0.9;
    ctx.stroke();
  }

  // Diagonal lattice accents matching screenshot feel
  ctx.strokeStyle = 'rgba(138, 102, 255, 0.24)';
  ctx.lineWidth = 1;
  for (let r = 2; r < ringPoints.length - 1; r++) {
    const a = ringPoints[r].pts;
    const b = ringPoints[r + 1].pts;
    for (let k = 0; k < SIDES; k += 2) {
      ctx.beginPath();
      ctx.moveTo(a[k].px, a[k].py);
      ctx.lineTo(b[(k + 1) % SIDES].px, b[(k + 1) % SIDES].py);
      ctx.stroke();
    }
  }

  // Rising pink-violet energy plume from bottom center
  const plumeX = x + w * 0.5;
  const plumeBottom = y + h * 0.96;
  const pg = ctx.createRadialGradient(plumeX, plumeBottom - 56, 4, plumeX, plumeBottom - 56, 95);
  pg.addColorStop(0, 'rgba(255, 195, 255, 0.85)');
  pg.addColorStop(0.28, 'rgba(220, 92, 255, 0.55)');
  pg.addColorStop(0.7, 'rgba(128, 42, 255, 0.16)');
  pg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = pg;
  ctx.fillRect(plumeX - 110, plumeBottom - 170, 220, 180);

  for (const p of plumeParticles) {
    const prog = (p.offset + t * p.speed) % 1;
    const py = plumeBottom - prog * 175;
    const px = plumeX + p.spread * (18 * (1 - prog * 0.55) + 8 * prog) + Math.sin(prog * 8 + p.wobble) * 5;
    const pa = (1 - prog) * (0.35 + prog * 0.65);
    const pr = p.size * (0.45 + 0.7 * (1 - prog));
    ctx.fillStyle = prog < 0.35
      ? \`rgba(255, 224, 255, \${pa * 0.75})\`
      : \`rgba(196, 108, 255, \${pa * 0.5})\`;
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  // Floating glass cloud badges matching screenshot
  drawGlassBadge(
    x + w * 0.37,
    y + h * 0.48 + Math.sin(t * Math.PI * 2) * 8,
    46,
    -0.1 + Math.sin(t * Math.PI * 2) * 0.05,
    t
  );
  drawGlassBadge(
    x + w * 0.67,
    y + h * 0.44 + Math.cos(t * Math.PI * 2) * 8,
    50,
    0.14 + Math.cos(t * Math.PI * 2) * 0.05,
    t
  );

  // Subtle dark UI chrome framing the hero frame
  drawHandBadge(x + 26, y + 26);
  drawMiniCircleIcon(x + w - 108, y + 24, 10.5, 'dots');
  drawMiniCircleIcon(x + w - 82, y + 24, 10.5, 'bolt');
  drawFinishPill(x + w - 64, y + 13, 50, 22);

  // Left vertical floating tool icons
  const lx = x + 30;
  const ly = y + h * 0.39;
  for (let i = 0; i < 4; i++) {
    drawMiniCircleIcon(lx, ly + i * 32, 9.5, i === 2 ? 'dots' : (i === 1 ? 'sun' : 'dot'));
  }

  // Bottom glass toolbar dock (Style | Color | Shape | Energy | Variation)
  const dockW = 248;
  const dockH = 62;
  const dx = x + (w - dockW) / 2;
  const dy = y + h - dockH - 18;
  roundRectPath(dx, dy, dockW, dockH, 16);
  ctx.fillStyle = 'rgba(20, 14, 34, 0.72)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 1;
  ctx.stroke();

  const tabs = ['Style', 'Color', 'Shape', 'Energy', 'Variation'];
  ctx.font = '500 8.5px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  tabs.forEach((tab, i) => {
    const tx = dx + 30 + i * 47;
    ctx.fillStyle = i === 3 ? '#FFFFFF' : 'rgba(255,255,255,0.55)';
    ctx.fillText(tab, tx, dy + 16);
  });

  // 4 icon slots under tabs
  for (let i = 0; i < 4; i++) {
    const bx = dx + 32 + i * 50;
    const by = dy + 26;
    roundRectPath(bx, by, 34, 28, 7);
    ctx.fillStyle = i === 2 ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.08)';
    ctx.fill();
    ctx.strokeStyle = i === 2 ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    if (i === 0) {
      ctx.arc(bx + 17, by + 14, 5.5, 0, Math.PI * 2);
    } else if (i === 1) {
      ctx.moveTo(bx + 17, by + 7);
      ctx.lineTo(bx + 23, by + 14);
      ctx.lineTo(bx + 17, by + 21);
      ctx.lineTo(bx + 11, by + 14);
      ctx.closePath();
    } else if (i === 2) {
      ctx.rect(bx + 11, by + 8, 12, 12);
    } else {
      ctx.moveTo(bx + 18, by + 7);
      ctx.lineTo(bx + 13, by + 15);
      ctx.lineTo(bx + 17, by + 15);
      ctx.lineTo(bx + 15, by + 21);
      ctx.lineTo(bx + 21, by + 13);
      ctx.lineTo(bx + 17, by + 13);
      ctx.closePath();
    }
    ctx.stroke();
  }

  ctx.restore();
  roundRectPath(x, y, w, h, 16);
  ctx.strokeStyle = 'rgba(180, 140, 255, 0.25)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
}

window.renderFrame = function(frameIdx) {
  const t = frameIdx / ${TOTAL_FRAMES};
  const phase = t * Math.PI * 2;

  // Dark purple-slate studio gutter background
  ctx.fillStyle = '#241F33';
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  // Subtle continuous camera breathing + tilted isometric grid angle matching screenshot
  const panX = Math.sin(phase) * 26;
  const panY = Math.cos(phase) * 14;
  const angle = -0.155 + Math.sin(phase) * 0.018;
  const zoom = 1.03 + Math.sin(phase * 2) * 0.018;

  ctx.translate(W / 2 + panX, H / 2 + panY);
  ctx.rotate(angle);
  ctx.scale(zoom, zoom);

  const G = 16;
  const CW = 670;
  const CH = 435;
  const left = -CW / 2;
  const top = -CH / 2;

  // Center hero wireframe tunnel panel
  drawHeroTunnelPanel(left, top, CW, CH, t);

  // Left cosmic warm star panel
  drawStarFieldPanel(left - 390 - G, top - 16, 390, CH + 24, stars, t, 'warm');

  // Right glossy pink sphere panel
  drawGlossyPinkPanel(left + CW + G, top - 10, 380, CH + 20, t);

  // Top center-left slider panel
  drawSliderPanel(left - 180, top - 230 - G, 520, 230, t);

  // Top right dark cosmos panel
  drawStarFieldPanel(left + 356, top - 230 - G, 460, 230, stars2, t, 'cool');

  // Top far-left dark cosmos panel
  drawStarFieldPanel(left - 620, top - 230 - G, 424, 230, stars2, t, 'cool');

  // Bottom center-right cosmic star panel
  drawStarFieldPanel(left + 210, top + CH + G, 580, 270, stars2, t, 'cool');

  // Bottom center-left dark accent panel
  drawStarFieldPanel(left - 340, top + CH + G, 534, 270, stars, t, 'warm');

  // Bottom far-right pink continuation panel
  drawGlossyPinkPanel(left + 806, top + CH + G, 320, 270, t);

  ctx.restore();

  // Subtle soft lens glow & vignette matching screenshot depth
  const vig = ctx.createRadialGradient(W * 0.5, H * 0.5, W * 0.25, W * 0.5, H * 0.5, W * 0.68);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(6, 5, 12, 0.36)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);
};

window.renderFrame(0);
</script>
</body>
</html>`;
}

async function waitForDevToolsPort(chromeProc) {
  return new Promise((resolve, reject) => {
    let stderrBuf = "";
    const timer = setTimeout(() => reject(new Error("Timed out waiting for Chrome DevTools endpoint.\n" + stderrBuf)), 15000);
    const onData = (chunk) => {
      stderrBuf += chunk.toString();
      const match = stderrBuf.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (match) {
        clearTimeout(timer);
        chromeProc.stderr.off("data", onData);
        resolve(match[1]);
      }
    };
    chromeProc.stderr.on("data", onData);
    chromeProc.once("exit", (code) => {
      clearTimeout(timer);
      reject(new Error(`Chrome exited early with code ${code}\n${stderrBuf}`));
    });
  });
}

function createCdpClient(wsUrl) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    let nextId = 1;
    const pending = new Map();

    ws.addEventListener("open", () => {
      resolve({
        send(method, params = {}) {
          const id = nextId++;
          return new Promise((res, rej) => {
            pending.set(id, { res, rej });
            ws.send(JSON.stringify({ id, method, params }));
          });
        },
        close() {
          ws.close();
        },
      });
    });

    ws.addEventListener("message", (event) => {
      const msg = JSON.parse(String(event.data));
      if (msg.id && pending.has(msg.id)) {
        const { res, rej } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) rej(new Error(msg.error.message || JSON.stringify(msg.error)));
        else res(msg.result);
      }
    });

    ws.addEventListener("error", (err) => reject(err));
  });
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "showreel-gen-"));
  const htmlPath = path.join(tmpDir, "scene.html");
  fs.writeFileSync(htmlPath, buildRendererHtml(), "utf8");

  const chromeBin = findChromeBinary();
  console.log(`Using browser: ${chromeBin}`);
  console.log(`Using ffmpeg: ${ffmpegPath}`);

  const chromeProc = spawn(
    chromeBin,
    [
      "--headless=new",
      "--disable-gpu-sandbox",
      "--no-sandbox",
      "--no-first-run",
      "--no-default-browser-check",
      "--disable-extensions",
      "--disable-background-networking",
      `--user-data-dir=${path.join(tmpDir, "profile")}`,
      `--window-size=${WIDTH},${HEIGHT}`,
      "--remote-debugging-port=0",
      "about:blank",
    ],
    { stdio: ["ignore", "ignore", "pipe"] }
  );

  let cdp = null;
  let ffmpegProc = null;

  try {
    const browserWsUrl = await waitForDevToolsPort(chromeProc);
    const portMatch = browserWsUrl.match(/:(\d+)\//);
    const listResp = await fetch(`http://127.0.0.1:${portMatch[1]}/json/list`);
    const targets = await listResp.json();
    const pageTarget = targets.find((t) => t.type === "page") || targets[0];
    if (!pageTarget?.webSocketDebuggerUrl) {
      throw new Error("Could not find page WebSocket debugger URL");
    }

    cdp = await createCdpClient(pageTarget.webSocketDebuggerUrl);
    await cdp.send("Page.enable");
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width: WIDTH,
      height: HEIGHT,
      deviceScaleFactor: 1,
      mobile: false,
    });

    const fileUrl = `file:///${htmlPath.replace(/\\/g, "/")}`;
    await cdp.send("Page.navigate", { url: fileUrl });
    await new Promise((r) => setTimeout(r, 500));

    ffmpegProc = spawn(
      ffmpegPath,
      [
        "-y",
        "-f", "image2pipe",
        "-vcodec", "mjpeg",
        "-framerate", String(FPS),
        "-i", "-",
        "-c:v", "libx264",
        "-preset", "medium",
        "-crf", "18",
        "-pix_fmt", "yuv420p",
        "-movflags", "+faststart",
        "-an",
        OUT_FILE,
      ],
      { stdio: ["pipe", "pipe", "pipe"] }
    );

    let ffmpegStderr = "";
    ffmpegProc.stderr.on("data", (d) => {
      ffmpegStderr += d.toString();
    });

    const ffmpegDone = new Promise((resolve, reject) => {
      ffmpegProc.once("error", reject);
      ffmpegProc.once("close", (code) => {
        if (code === 0) resolve();
        else reject(new Error(`ffmpeg exited with code ${code}\n${ffmpegStderr}`));
      });
    });

    console.log(`Rendering ${TOTAL_FRAMES} frames at ${WIDTH}x${HEIGHT} (${FPS}fps)...`);
    for (let i = 0; i < TOTAL_FRAMES; i++) {
      const evalRes = await cdp.send("Runtime.evaluate", {
        expression: `window.renderFrame(${i}); document.getElementById('c').toDataURL('image/jpeg', 0.92);`,
        returnByValue: true,
      });
      const dataUrl = evalRes?.result?.value;
      if (typeof dataUrl !== "string" || !dataUrl.startsWith("data:image/jpeg;base64,")) {
        throw new Error(`Invalid frame data at frame ${i}`);
      }
      const buf = Buffer.from(dataUrl.slice("data:image/jpeg;base64,".length), "base64");
      const canWrite = ffmpegProc.stdin.write(buf);
      if (!canWrite) {
        await new Promise((res) => ffmpegProc.stdin.once("drain", res));
      }
      if ((i + 1) % 60 === 0 || i === TOTAL_FRAMES - 1) {
        console.log(`  Rendered frame ${i + 1}/${TOTAL_FRAMES}`);
      }
    }

    ffmpegProc.stdin.end();
    await ffmpegDone;

    const stats = fs.statSync(OUT_FILE);
    console.log(`Generated ${OUT_FILE} (${(stats.size / 1024).toFixed(1)} KB)`);
    if (stats.size < 200 * 1024) {
      throw new Error(`Generated video is too small (${stats.size} bytes < 200KB)`);
    }
  } finally {
    if (cdp) {
      try { cdp.close(); } catch {}
    }
    try {
      chromeProc.kill("SIGTERM");
    } catch {}
    await new Promise((res) => {
      if (chromeProc.exitCode !== null) return res();
      const timer = setTimeout(res, 2000);
      chromeProc.once("exit", () => {
        clearTimeout(timer);
        res();
      });
    });
    try {
      fs.rmSync(tmpDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    } catch {}
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

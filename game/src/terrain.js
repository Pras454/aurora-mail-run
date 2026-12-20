// Night fjord scenery: aurora, snow ranges, mirror water, pines, village.
import { VIEW, seeded, clamp } from './config.js';

const stars = (() => { const r = seeded(41); return Array.from({ length: 240 }, () => [r() * VIEW.w, r() * 300, r() * 1.8 + .4, r()]); })();
const peaksFar = (() => { const r = seeded(97); return Array.from({ length: 26 }, (_, i) => [i * 56 - 40, 120 + r() * 130]); })();
const peaksNear = (() => { const r = seeded(123); return Array.from({ length: 18 }, (_, i) => [i * 82 - 60, 170 + r() * 150]); })();
const pines = (() => { const r = seeded(733); return Array.from({ length: 90 }, () => [r(), r(), r()]); })();
const lamps = (() => { const r = seeded(991); return Array.from({ length: 70 }, () => [r(), r()]); })();

export function drawSky(ctx, t, bank) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.horizon + 40);
  g.addColorStop(0, '#04101f'); g.addColorStop(.55, '#0a2742'); g.addColorStop(1, '#17506b');
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW.w, VIEW.horizon + 60);
  for (const [x, y, s, tw] of stars) {
    ctx.fillStyle = `rgba(230,245,255,${.35 + .6 * Math.abs(Math.sin(t * .7 + tw * 9))})`;
    ctx.fillRect(x - bank * 14, y, s, s);
  }
  // moon with halo
  const mx = 1095 - bank * 20, my = 78;
  const halo = ctx.createRadialGradient(mx, my, 8, mx, my, 90);
  halo.addColorStop(0, 'rgba(235,245,255,.55)'); halo.addColorStop(1, 'rgba(235,245,255,0)');
  ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(mx, my, 90, 0, 7); ctx.fill();
  ctx.fillStyle = '#eef6ff'; ctx.beginPath(); ctx.arc(mx, my, 27, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(170,195,220,.5)';
  for (const [dx, dy, r] of [[-8, -4, 6], [9, 7, 5], [3, -12, 4]]) { ctx.beginPath(); ctx.arc(mx + dx, my + dy, r, 0, 7); ctx.fill(); }
  drawAurora(ctx, t, bank);
}

function drawAurora(ctx, t, bank) {
  for (let band = 0; band < 3; band++) {
    ctx.beginPath();
    for (let x = -40; x <= VIEW.w + 40; x += 16) {
      const y = 58 + band * 34 + Math.sin(x * .004 + t * .35 + band * 1.7) * 26 + Math.sin(x * .011 - t * .2) * 10;
      x === -40 ? ctx.moveTo(x - bank * 30, y) : ctx.lineTo(x - bank * 30, y);
    }
    for (let x = VIEW.w + 40; x >= -40; x -= 16) {
      const y = 118 + band * 40 + Math.sin(x * .004 + t * .35 + band * 1.7) * 30;
      ctx.lineTo(x - bank * 30, y);
    }
    ctx.closePath();
    const g = ctx.createLinearGradient(0, 30, 0, 230);
    const hue = ['rgba(64,255,170,', 'rgba(64,220,255,', 'rgba(170,120,255,'][band];
    g.addColorStop(0, hue + '.52)'); g.addColorStop(1, hue + '0)');
    ctx.fillStyle = g; ctx.fill();
  }
  // vertical curtain rays
  ctx.strokeStyle = 'rgba(120,255,200,.13)'; ctx.lineWidth = 5;
  for (let i = 0; i < 42; i++) {
    const x = i * 32 + Math.sin(t * .5 + i) * 7 - bank * 30;
    const top = 66 + Math.sin(i * .55 + t * .35) * 24;
    ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x + 10, top + 105); ctx.stroke();
  }
}

function range(ctx, peaks, base, color, snow, shift) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(-80, base);
  peaks.forEach(([x, h], i) => {
    const px = x - shift;
    ctx.lineTo(px, base - h);
    if (i < peaks.length - 1) ctx.lineTo(px + 30, base - h * .45);
  });
  ctx.lineTo(VIEW.w + 80, base); ctx.closePath(); ctx.fill();
  ctx.fillStyle = snow;
  for (const [x, h] of peaks) {
    const px = x - shift, py = base - h;
    ctx.beginPath(); ctx.moveTo(px - 17, py + 30); ctx.lineTo(px, py); ctx.lineTo(px + 17, py + 30);
    ctx.lineTo(px + 6, py + 22); ctx.lineTo(px, py + 30); ctx.lineTo(px - 7, py + 21); ctx.closePath(); ctx.fill();
  }
}

export function drawTerrain(ctx, state, t) {
  const bank = state.bank, dist = state.distance;
  range(ctx, peaksFar, VIEW.horizon + 26, '#123a56', 'rgba(225,242,255,.85)', bank * 34 + (dist * .004) % 56);
  range(ctx, peaksNear, VIEW.horizon + 54, '#0a2a40', 'rgba(240,248,255,.95)', bank * 58 + (dist * .009) % 82);
  // fjord water with aurora reflection
  const g = ctx.createLinearGradient(0, VIEW.horizon + 30, 0, VIEW.h);
  g.addColorStop(0, '#0d3d5c'); g.addColorStop(.45, '#082a44'); g.addColorStop(1, '#04182c');
  ctx.fillStyle = g; ctx.fillRect(0, VIEW.horizon + 30, VIEW.w, VIEW.h - VIEW.horizon);
  ctx.save(); ctx.globalAlpha = .20;
  for (let i = 0; i < 46; i++) {
    const y = VIEW.horizon + 52 + i * 8.4;
    const w = 90 + i * 15, x = VIEW.w / 2 - w / 2 - bank * (40 + i * 5) + Math.sin(t * 1.4 + i * 1.7) * (8 + i * .5);
    ctx.fillStyle = i % 3 ? '#39e6a3' : '#57c8ff';
    ctx.fillRect(x, y, w * (.35 + .3 * Math.sin(i * 2.3 + t)), 3);
  }
  ctx.restore();
  // snowy shores sweeping past in perspective
  for (const side of [-1, 1]) {
    ctx.fillStyle = side < 0 ? '#0d3049' : '#0b2b42';
    ctx.beginPath();
    ctx.moveTo(side < 0 ? 0 : VIEW.w, VIEW.horizon + 34);
    ctx.lineTo(VIEW.w / 2 + side * 205 - bank * 90, VIEW.horizon + 58);
    ctx.lineTo(VIEW.w / 2 + side * 720 - bank * 190, VIEW.h);
    ctx.lineTo(side < 0 ? 0 : VIEW.w, VIEW.h);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(225,243,255,.5)'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(VIEW.w / 2 + side * 205 - bank * 90, VIEW.horizon + 58);
    ctx.lineTo(VIEW.w / 2 + side * 720 - bank * 190, VIEW.h); ctx.stroke();
  }
  // pines and village lamps rushing by on both shores
  for (const [u, v, s] of pines) {
    const depth = ((v + dist * .00022) % 1);
    const y = VIEW.horizon + 62 + depth * depth * 330;
    const spread = 225 + depth * 520;
    const side = u < .5 ? -1 : 1;
    const x = VIEW.w / 2 + side * spread * (0.72 + (u % .5)) - bank * (90 + depth * 120);
    const h = 12 + depth * 64 * (0.7 + s * .6);
    ctx.fillStyle = '#06231f';
    ctx.beginPath(); ctx.moveTo(x, y - h); ctx.lineTo(x - h * .3, y); ctx.lineTo(x + h * .3, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(235,248,255,.75)';
    ctx.beginPath(); ctx.moveTo(x, y - h); ctx.lineTo(x - h * .13, y - h * .68); ctx.lineTo(x + h * .13, y - h * .68); ctx.closePath(); ctx.fill();
  }
  for (const [u, v] of lamps) {
    const depth = ((v + dist * .00022) % 1);
    const y = VIEW.horizon + 66 + depth * depth * 320;
    const side = u < .5 ? -1 : 1;
    const x = VIEW.w / 2 + side * (245 + depth * 500) * (0.8 + (u % .5) * .5) - bank * (90 + depth * 120);
    const r = 1.4 + depth * 3.4;
    const glow = ctx.createRadialGradient(x, y, 0, x, y, r * 5);
    glow.addColorStop(0, 'rgba(255,196,92,.95)'); glow.addColorStop(1, 'rgba(255,196,92,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y, r * 5, 0, 7); ctx.fill();
  }
  // drifting snow
  ctx.fillStyle = 'rgba(240,250,255,.75)';
  for (let i = 0; i < 70; i++) {
    const x = ((i * 173 + t * (26 + i % 5 * 9)) % (VIEW.w + 40)) - 20;
    const y = ((i * 97 + t * (34 + i % 7 * 8)) % VIEW.h);
    ctx.fillRect(x, y, 2.2, 2.2);
  }
}

export function project(state, worldX, alt, ahead) {
  const scale = clamp(760 / Math.max(ahead, 60), .12, 1.55);
  const x = VIEW.w / 2 + (worldX - state.x) * 430 * scale - state.bank * 60;
  const y = VIEW.horizon + 26 - (alt - state.alt) * .34 * scale;
  return { x, y, scale };
}

export function drawRing(ctx, state, ring, t, active) {
  const ahead = ring.at - state.distance;
  if (ahead < -80 || ahead > 2600) return;
  const p = project(state, ring.x, ring.alt, Math.max(ahead, 60));
  const r = 118 * p.scale;
  ctx.save();
  ctx.globalAlpha = clamp(1.15 - ahead / 2600, .25, 1);
  ctx.lineWidth = Math.max(3, 13 * p.scale);
  ctx.strokeStyle = active ? '#ffd166' : 'rgba(140,220,255,.55)';
  ctx.shadowColor = active ? '#ffb703' : '#57c8ff'; ctx.shadowBlur = active ? 34 : 12;
  ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.lineWidth = Math.max(2, 4 * p.scale); ctx.strokeStyle = 'rgba(255,255,255,.9)';
  ctx.setLineDash([14 * p.scale, 12 * p.scale]); ctx.lineDashOffset = -t * 60;
  ctx.beginPath(); ctx.arc(p.x, p.y, r * .86, 0, 7); ctx.stroke();
  ctx.setLineDash([]);
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2 + t * .8;
    ctx.fillStyle = i % 2 ? '#fff3c4' : '#7bf1c8';
    ctx.beginPath(); ctx.arc(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, Math.max(2, 6 * p.scale), 0, 7); ctx.fill();
  }
  if (active && ahead > 120) {
    ctx.fillStyle = '#ffe9a8'; ctx.font = `bold ${Math.max(15, 25 * p.scale)}px Georgia, serif`;
    ctx.textAlign = 'center'; ctx.fillText(ring.name, p.x, p.y - r - 18 * p.scale);
  }
  ctx.restore();
}

export function drawStrip(ctx, state, t) {
  const ahead = 8800 - state.distance;
  if (ahead > 2400) return;
  const p = project(state, 0, 120, Math.max(ahead, 80));
  const w = 150 * p.scale, len = 300 * p.scale;
  ctx.save();
  ctx.fillStyle = '#cfe9f7';
  ctx.beginPath();
  ctx.moveTo(p.x - w * .32, p.y); ctx.lineTo(p.x + w * .32, p.y);
  ctx.lineTo(p.x + w, p.y + len); ctx.lineTo(p.x - w, p.y + len);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(2, 5 * p.scale);
  ctx.setLineDash([26 * p.scale, 20 * p.scale]);
  ctx.beginPath(); ctx.moveTo(p.x, p.y + 8); ctx.lineTo(p.x, p.y + len); ctx.stroke();
  ctx.setLineDash([]);
  for (let i = 0; i < 9; i++) {
    const f = i / 8, y = p.y + f * len, half = w * (.32 + .68 * f);
    for (const side of [-1, 1]) {
      const x = p.x + side * half;
      const glow = ctx.createRadialGradient(x, y, 0, x, y, 22 * p.scale);
      glow.addColorStop(0, 'rgba(255,190,80,.95)'); glow.addColorStop(1, 'rgba(255,190,80,0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y, 22 * p.scale, 0, 7); ctx.fill();
    }
  }
  ctx.fillStyle = '#fff2cf'; ctx.font = `bold ${Math.max(16, 27 * p.scale)}px Georgia, serif`;
  ctx.textAlign = 'center'; ctx.fillText('FJORD POST · ICE STRIP', p.x, p.y - 24 * p.scale);
  ctx.restore();
}

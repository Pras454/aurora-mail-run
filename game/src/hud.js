// Lit instrument panel: compass, tapes, horizon, gauges, chart, objectives.
import { ROUTE, STRIP, clamp } from './config.js';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(6,20,34,.78)';
  ctx.strokeStyle = 'rgba(140,220,255,.45)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill(); ctx.stroke();
}
function label(ctx, text, x, y, size = 13, color = '#9fd8f2', align = 'left') {
  ctx.fillStyle = color; ctx.font = `bold ${size}px system-ui, sans-serif`;
  ctx.textAlign = align; ctx.fillText(text, x, y);
}
function gauge(ctx, x, y, w, frac, color, text) {
  ctx.fillStyle = 'rgba(255,255,255,.14)';
  ctx.beginPath(); ctx.roundRect(x, y, w, 12, 6); ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.roundRect(x, y, w * clamp(frac, 0, 1), 12, 6); ctx.fill();
  label(ctx, text, x, y - 6, 12);
}

export function drawHud(ctx, state, t) {
  // compass ribbon
  panel(ctx, 440, 14, 400, 52);
  const heading = ((state.heading % 360) + 360) % 360;
  ctx.save(); ctx.beginPath(); ctx.roundRect(448, 20, 384, 40, 9); ctx.clip();
  for (let d = -60; d <= 60; d += 15) {
    const deg = Math.round((heading + d) / 15) * 15;
    const x = 640 + (deg - heading) * 4.6;
    const names = { 0: 'N', 45: 'NE', 90: 'E', 135: 'SE', 180: 'S', 225: 'SW', 270: 'W', 315: 'NW' };
    const norm = ((deg % 360) + 360) % 360;
    label(ctx, names[norm] || String(norm), x, 48, names[norm] ? 19 : 13,
      norm === 90 ? '#ffd166' : '#dff4ff', 'center');
    ctx.fillStyle = '#7fc7e8'; ctx.fillRect(x - 1, 52, 2, 7);
  }
  ctx.restore();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.moveTo(640, 66); ctx.lineTo(632, 54); ctx.lineTo(648, 54); ctx.closePath(); ctx.fill();
  label(ctx, `HDG ${String(Math.round(heading)).padStart(3, '0')}°`, 640, 86, 14, '#ffe9a8', 'center');

  // speed tape (left) and altitude tape (right)
  tape(ctx, 22, 190, 'SPD', state.speed, 'kt', 40, 190, '#7bf1c8');
  tape(ctx, 1170, 190, 'ALT', state.alt, 'ft', 0, 1600, '#8fd0ff');

  // artificial horizon + vertical speed
  panel(ctx, 1036, 452, 222, 158);
  label(ctx, 'ATTITUDE', 1147, 476, 12, '#9fd8f2', 'center');
  ctx.save();
  ctx.beginPath(); ctx.arc(1108, 540, 46, 0, 7); ctx.clip();
  ctx.translate(1108, 540); ctx.rotate(-state.bank * .5);
  ctx.fillStyle = '#1d5f86'; ctx.fillRect(-60, -60 + state.pitchVis * 26, 120, 60);
  ctx.fillStyle = '#5b4632'; ctx.fillRect(-60, state.pitchVis * 26, 120, 60);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(-60, state.pitchVis * 26 - 1.5, 120, 3);
  ctx.restore();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(1072, 540); ctx.lineTo(1098, 540); ctx.lineTo(1108, 550);
  ctx.lineTo(1118, 540); ctx.lineTo(1144, 540); ctx.stroke();
  label(ctx, `V/S ${state.vs >= 0 ? '+' : ''}${Math.round(state.vs)}`, 1196, 520, 15, '#dff4ff', 'center');
  label(ctx, state.gear ? 'GEAR ▼' : 'GEAR ▲', 1196, 548, 14, state.gear ? '#7bf1c8' : '#8aa6b5', 'center');
  label(ctx, state.flaps ? 'FLAPS ▼' : 'FLAPS ▲', 1196, 572, 14, state.flaps ? '#7bf1c8' : '#8aa6b5', 'center');
  label(ctx, state.brake ? 'BRAKE' : '', 1196, 596, 14, '#ffd166', 'center');

  // throttle / fuel / hull
  panel(ctx, 22, 452, 236, 158);
  gauge(ctx, 42, 496, 196, state.throttle, '#ffd166', `THROTTLE ${Math.round(state.throttle * 100)}%`);
  gauge(ctx, 42, 540, 196, state.fuel / 100, state.fuel < 22 ? '#ff6b5e' : '#7bf1c8', `FUEL ${Math.round(state.fuel)}%`);
  gauge(ctx, 42, 584, 196, state.hull / 100, state.hull < 35 ? '#ff6b5e' : '#8fd0ff', `HULL ${Math.round(state.hull)}%`);

  // objective card + route chart
  panel(ctx, 22, 84, 300, 92);
  const ring = ROUTE[state.ringIndex];
  label(ctx, ring ? `MAIL DROP ${state.ringIndex + 1} / ${ROUTE.length}` : 'FINAL APPROACH', 40, 112, 13, '#9fd8f2');
  label(ctx, ring ? ring.name : STRIP.name, 40, 140, 24, '#fff3c4');
  const target = ring ? ring.at : STRIP.at;
  label(ctx, ring ? `${ring.note} · ${Math.max(0, Math.round(target - state.distance))} m`
                   : `gear + flaps, slow, heading 090° · ${Math.max(0, Math.round(target - state.distance))} m`,
        40, 164, 13, '#cfeaf8');
  drawChart(ctx, state);
  label(ctx, `SCORE ${state.score}`, 1258, 40, 22, '#ffe9a8', 'right');
  label(ctx, `WIND ${state.wind >= 0 ? '→' : '←'} ${Math.abs(Math.round(state.wind))} kt`, 1258, 66, 14, '#cfeaf8', 'right');

  if (state.message && t < state.messageUntil) {
    ctx.fillStyle = 'rgba(6,20,34,.82)';
    ctx.beginPath(); ctx.roundRect(390, 108, 500, 54, 14); ctx.fill();
    ctx.strokeStyle = 'rgba(255,209,102,.7)'; ctx.stroke();
    label(ctx, state.message, 640, 143, 24, '#ffe9a8', 'center');
  }
  if (state.stall && state.mode === 'fly') {
    if ((t * 2.4) % 1 < .65) label(ctx, '⚠ STALL — nose down, add power', 640, 196, 26, '#ff8a7a', 'center');
  }
}

function tape(ctx, x, y, name, value, unit, lo, hi, color) {
  panel(ctx, x, y, 88, 216);
  label(ctx, name, x + 44, y + 28, 14, '#9fd8f2', 'center');
  const step = name === 'SPD' ? 20 : 200;
  ctx.save(); ctx.beginPath(); ctx.roundRect(x + 6, y + 38, 76, 132, 8); ctx.clip();
  for (let v = Math.floor((value - step * 3) / step) * step; v <= value + step * 3; v += step) {
    if (v < lo || v > hi) continue;
    const yy = y + 104 - (v - value) * (name === 'SPD' ? 2.6 : .26);
    label(ctx, String(v), x + 44, yy + 5, 15, '#dff4ff', 'center');
    ctx.fillStyle = color; ctx.fillRect(x + 10, yy - 1, 12, 2); ctx.fillRect(x + 66, yy - 1, 12, 2);
  }
  ctx.restore();
  ctx.fillStyle = 'rgba(255,209,102,.92)';
  ctx.beginPath(); ctx.roundRect(x + 8, y + 176, 72, 32, 8); ctx.fill();
  label(ctx, `${Math.round(value)}`, x + 44, y + 199, 21, '#22303a', 'center');
  label(ctx, unit, x + 44, y + 224 - 14, 11, '#9fd8f2', 'center');
}

function drawChart(ctx, state) {
  panel(ctx, 958, 84, 300, 92);
  label(ctx, 'FJORD POST CHART', 976, 108, 12, '#9fd8f2');
  ctx.strokeStyle = 'rgba(140,220,255,.55)'; ctx.lineWidth = 2; ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ROUTE.forEach((r, i) => {
    const x = 992 + i * 40, y = 146 - (r.alt - 500) * .045;
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  });
  ctx.lineTo(1236, 152); ctx.stroke(); ctx.setLineDash([]);
  ROUTE.forEach((r, i) => {
    const x = 992 + i * 40, y = 146 - (r.alt - 500) * .045;
    ctx.fillStyle = i < state.ringIndex ? '#7bf1c8' : i === state.ringIndex ? '#ffd166' : '#5f87a0';
    ctx.beginPath(); ctx.arc(x, y, i === state.ringIndex ? 8 : 6, 0, 7); ctx.fill();
    label(ctx, String(i + 1), x, y + 4, 10, '#10222f', 'center');
  });
  ctx.fillStyle = '#fff3c4'; ctx.fillRect(1228, 146, 16, 5);
  label(ctx, 'STRIP', 1236, 170, 10, '#cfeaf8', 'center');
  const px = 968 + clamp(state.distance / STRIP.at, 0, 1) * 268;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.moveTo(px, 160); ctx.lineTo(px - 6, 172); ctx.lineTo(px + 6, 172); ctx.closePath(); ctx.fill();
}

export function drawTitle(ctx, state, t) {
  ctx.fillStyle = 'rgba(4,14,26,.45)'; ctx.fillRect(0, 0, 1280, 720);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 84px Georgia, serif';
  ctx.shadowColor = '#39e6a3'; ctx.shadowBlur = 34;
  ctx.fillText('AURORA MAIL RUN', 640, 210);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#dff4ff'; ctx.font = 'italic 30px Georgia, serif';
  ctx.fillText('Fjord Post · six mail rings under the northern lights', 640, 258);
  ctx.font = '21px system-ui, sans-serif'; ctx.fillStyle = '#cfeaf8';
  const lines = [
    'Thread each glowing ring in order — mind throttle, stall, crosswind, fuel and hull.',
    'Then land eastbound (090°) on the ice strip: gear down, flaps down, slow and gentle.',
    'Arrows or mouse steer · W/S throttle · F flaps · G gear · B brake · P pause',
  ];
  lines.forEach((s, i) => ctx.fillText(s, 640, 330 + i * 36));
  if ((t * 1.4) % 1 < .72) {
    ctx.fillStyle = '#ffd166'; ctx.font = 'bold 30px Georgia, serif';
    ctx.fillText('Press ENTER or click to take off', 640, 486);
  }
}

export function drawEnd(ctx, state) {
  ctx.fillStyle = 'rgba(4,14,26,.55)'; ctx.fillRect(0, 0, 1280, 720);
  ctx.textAlign = 'center';
  ctx.fillStyle = state.won ? '#ffe9a8' : '#ff9a8a';
  ctx.font = 'bold 72px Georgia, serif';
  ctx.fillText(state.won ? 'MAIL DELIVERED!' : 'SORTIE LOST', 640, 240);
  ctx.fillStyle = '#dff4ff'; ctx.font = '26px Georgia, serif';
  ctx.fillText(state.endText, 640, 300);
  ctx.font = '22px system-ui, sans-serif'; ctx.fillStyle = '#cfeaf8';
  ctx.fillText(`Rings ${state.ringsHit}/${ROUTE.length} · Fuel ${Math.round(state.fuel)}% · Hull ${Math.round(state.hull)}%`, 640, 356);
  ctx.fillStyle = '#ffd166'; ctx.font = 'bold 40px Georgia, serif';
  ctx.fillText(`SCORE ${state.score}`, 640, 424);
  ctx.fillStyle = '#dff4ff'; ctx.font = '21px system-ui, sans-serif';
  ctx.fillText('Press R to fly the route again', 640, 486);
}

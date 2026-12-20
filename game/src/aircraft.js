// The Fjord Post mail plane, drawn from a chase camera: floats, lit cabin,
// spinning prop blur, nav lights and a mail sack on the rear rack.
export function drawPlane(ctx, state, t) {
  const cx = 640 + state.x * 60, cy = 512 + Math.sin(t * 2.1) * 4 - state.pitchVis * 16;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(state.bank * .42);
  const shake = state.stall ? Math.sin(t * 55) * 3 : 0;
  ctx.translate(shake, Math.abs(shake) * .5);
  // wake glow on the water far below
  ctx.fillStyle = 'rgba(120,230,255,.16)';
  ctx.beginPath(); ctx.ellipse(0, 168, 190, 20, 0, 0, 7); ctx.fill();
  // tail fin with post horn emblem
  ctx.fillStyle = '#b3392e';
  ctx.beginPath(); ctx.moveTo(-8, -58); ctx.lineTo(10, -122); ctx.lineTo(38, -118); ctx.lineTo(26, -46); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(16, -92, 13, 0, 7); ctx.fill();
  ctx.fillStyle = '#7a1f18'; ctx.font = 'bold 17px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('✉', 16, -86);
  // horizontal stabiliser
  ctx.fillStyle = '#93302a';
  ctx.beginPath(); ctx.moveTo(-118, -34); ctx.lineTo(118, -34); ctx.lineTo(88, -8); ctx.lineTo(-88, -8); ctx.closePath(); ctx.fill();
  // main wing, cream with red tips and struts
  const wing = ctx.createLinearGradient(-330, 0, 330, 0);
  wing.addColorStop(0, '#a83a30'); wing.addColorStop(.14, '#f3e3c2'); wing.addColorStop(.5, '#fff6dd');
  wing.addColorStop(.86, '#f3e3c2'); wing.addColorStop(1, '#a83a30');
  ctx.fillStyle = wing;
  ctx.beginPath();
  ctx.moveTo(-338, -18); ctx.quadraticCurveTo(-170, -44, 0, -40);
  ctx.quadraticCurveTo(170, -44, 338, -18); ctx.lineTo(318, 8);
  ctx.quadraticCurveTo(150, -12, 0, -10); ctx.quadraticCurveTo(-150, -12, -318, 8);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(90,50,30,.55)'; ctx.lineWidth = 2;
  for (let i = -6; i <= 6; i++) { ctx.beginPath(); ctx.moveTo(i * 48, -38 + Math.abs(i) * 2); ctx.lineTo(i * 48, -8); ctx.stroke(); }
  ctx.strokeStyle = '#5b4632'; ctx.lineWidth = 5;
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(s * 42, 34); ctx.lineTo(s * 168, -22); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 42, 34); ctx.lineTo(s * 96, -28); ctx.stroke();
  }
  // fuselage
  const body = ctx.createLinearGradient(-70, 0, 70, 0);
  body.addColorStop(0, '#8f2f27'); body.addColorStop(.35, '#c94a3a'); body.addColorStop(.62, '#e8eef2'); body.addColorStop(1, '#9fb4c0');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-58, -34); ctx.quadraticCurveTo(-66, 46, -34, 84);
  ctx.quadraticCurveTo(0, 104, 34, 84); ctx.quadraticCurveTo(66, 46, 58, -34);
  ctx.quadraticCurveTo(30, -66, 0, -66); ctx.quadraticCurveTo(-30, -66, -58, -34);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd166'; ctx.fillRect(-58, 26, 116, 9);
  // lit cabin windows
  for (const [x, y, w, h] of [[-38, -44, 30, 34], [8, -44, 30, 34], [-34, 2, 24, 24], [10, 2, 24, 24]]) {
    const wg = ctx.createLinearGradient(x, y, x, y + h);
    wg.addColorStop(0, '#fff3b0'); wg.addColorStop(1, '#ffb703');
    ctx.fillStyle = wg;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 7); ctx.fill();
    ctx.strokeStyle = '#4a2c20'; ctx.lineWidth = 3; ctx.stroke();
  }
  // pilot silhouette
  ctx.fillStyle = '#33241d';
  ctx.beginPath(); ctx.arc(-23, -26, 10, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-23, -8, 13, 9, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#f4f1de'; ctx.fillRect(-34, -38, 22, 6); // scarf band
  // mail sack on the rear rack
  ctx.fillStyle = '#8a6b45';
  ctx.beginPath(); ctx.ellipse(0, 66, 30, 20, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#5f472c'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#fff6dd'; ctx.font = 'bold 13px Georgia, serif'; ctx.fillText('POST', 0, 71);
  // floats and gear
  for (const s of [-1, 1]) {
    ctx.strokeStyle = '#42525c'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(s * 36, 70); ctx.lineTo(s * 86, 118); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 10, 84); ctx.lineTo(s * 86, 118); ctx.stroke();
    const fg = ctx.createLinearGradient(s * 40, 0, s * 150, 0);
    fg.addColorStop(0, '#dfe9ee'); fg.addColorStop(1, '#7e97a6');
    ctx.fillStyle = fg;
    ctx.beginPath(); ctx.ellipse(s * 96, 128, 74, 15, s * .05, 0, 7); ctx.fill();
    ctx.fillStyle = '#b3392e'; ctx.beginPath(); ctx.ellipse(s * 158, 124, 18, 11, s * .2, 0, 7); ctx.fill();
    if (state.gear) {
      ctx.fillStyle = '#1c262c'; ctx.beginPath(); ctx.arc(s * 84, 148, 15, 0, 7); ctx.fill();
      ctx.fillStyle = '#cfd8dc'; ctx.beginPath(); ctx.arc(s * 84, 148, 6, 0, 7); ctx.fill();
    }
  }
  // prop blur disc ahead of the nose (seen edge-on from behind as a halo)
  ctx.strokeStyle = `rgba(240,248,255,${.16 + state.throttle * .22})`;
  ctx.lineWidth = 10;
  ctx.beginPath(); ctx.ellipse(0, -6, 96, 118, 0, 0, 7); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,209,102,.35)'; ctx.lineWidth = 3;
  const pa = t * (14 + state.throttle * 30);
  for (let i = 0; i < 3; i++) {
    const a = pa + i * Math.PI * 2 / 3;
    ctx.beginPath(); ctx.moveTo(Math.cos(a) * 20, -6 + Math.sin(a) * 24);
    ctx.lineTo(Math.cos(a) * 92, -6 + Math.sin(a) * 112); ctx.stroke();
  }
  // nav lights: red port, green starboard, white tail strobe
  const strobe = (t % 1.1) < .09;
  for (const [x, y, c] of [[-336, -12, '#ff4d4d'], [336, -12, '#3dff8e'], [0, -120, strobe ? '#ffffff' : '#ffe9a8']]) {
    const glow = ctx.createRadialGradient(x, y, 0, x, y, 30);
    glow.addColorStop(0, c); glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y, 30, 0, 7); ctx.fill();
    ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill();
  }
  ctx.restore();
}

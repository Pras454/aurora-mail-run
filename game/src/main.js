// Aurora Mail Run — game state, flight model, missions and landing gate.
import { ROUTE, STRIP, PLANE, SCORE, clamp, lerp } from './config.js';
import { drawSky, drawTerrain, drawRing, drawStrip } from './terrain.js';
import { drawPlane } from './aircraft.js';
import { drawHud, drawTitle, drawEnd } from './hud.js';
import { bindInput, steer, keys } from './input.js';

const canvas = document.getElementById('sky');
const ctx = canvas.getContext('2d');
const scene = new URLSearchParams(location.search).get('scene');

function freshState() {
  return {
    mode: 'title', distance: 0, x: 0, alt: 700, speed: 112, heading: 90,
    bank: 0, pitchVis: 0, vs: 0, throttle: .68, fuel: 100, hull: 100,
    ringIndex: 0, ringsHit: 0, score: 0, wind: 0, stall: false,
    gear: false, flaps: false, brake: false, message: '', messageUntil: 0,
    won: false, endText: '', paused: false, time: 0,
  };
}
let state = freshState();

function say(text, seconds = 2.6) {
  state.message = text;
  state.messageUntil = state.time + seconds;
}
function start() {
  const keep = state.time;
  state = freshState();
  state.time = keep;
  state.mode = 'fly';
  say('Takeoff! First mail ring ahead — Harbour Ring', 3.2);
}
function finish(won, text) {
  state.mode = 'end'; state.won = won; state.endText = text;
  if (won) state.score += SCORE.landing + Math.round(state.fuel) * SCORE.fuelBonus
    + Math.round(state.hull) * SCORE.hullBonus;
}

bindInput(canvas, (key) => {
  if ((key === 'enter' || key === 'start') && state.mode === 'title') start();
  else if (key === 'r') start();
  else if (key === 'p' && state.mode === 'fly') state.paused = !state.paused;
  else if (key === 'f' && state.mode === 'fly') { state.flaps = !state.flaps; say(state.flaps ? 'Flaps down — slower, steadier' : 'Flaps up'); }
  else if (key === 'g' && state.mode === 'fly') { state.gear = !state.gear; say(state.gear ? 'Gear down' : 'Gear up'); }
  else if (key === 'b' && state.mode === 'fly') state.brake = !state.brake;
});

// Deterministic screenshot scenes (real game states, posed for the camera).
function poseScene(name) {
  state = freshState();
  state.mode = 'fly';
  if (name === 'cover') {
    Object.assign(state, { distance: 240, x: -.1, alt: 640, speed: 124, heading: 88, bank: -.18, throttle: .74, fuel: 94, wind: 4 });
    say('Harbour Ring ahead — thread the gold ring!', 99);
  } else if (name === 'title') {
    Object.assign(state, { mode: 'title', distance: 300, alt: 760, speed: 118, bank: .12 });
  } else if (name === 'aurora') {
    Object.assign(state, { distance: 6920, x: .1, alt: 990, speed: 131, heading: 94, bank: .3, ringIndex: 5, ringsHit: 5, score: 780, throttle: .8, fuel: 58, hull: 92, wind: -9 });
    say('Aurora Ring — last mail drop!', 99);
  } else if (name === 'runway') {
    Object.assign(state, { distance: 8120, x: -.05, alt: 300, speed: 84, heading: 90, bank: -.06, ringIndex: 6, ringsHit: 6, score: 940, throttle: .34, fuel: 41, hull: 96, gear: true, flaps: true });
    say('Final: gear ✓ flaps ✓ slow ✓ 090° ✓', 99);
  } else if (name === 'win') {
    Object.assign(state, { distance: 8790, x: 0, alt: 130, speed: 58, heading: 90, ringIndex: 6, ringsHit: 6, score: 940, fuel: 38, hull: 96, gear: true, flaps: true, throttle: .12 });
    finish(true, 'All six mail rings threaded and a gentle touchdown on the ice strip.');
  }
  state.time = 12.4;
}
if (scene) poseScene(scene);

function update(dt) {
  state.time += dt;
  if (state.mode !== 'fly' || state.paused || scene) return;
  const { roll, pitch } = steer();
  if (keys.has('w')) state.throttle = clamp(state.throttle + dt * .55, 0, 1);
  if (keys.has('s')) state.throttle = clamp(state.throttle - dt * .55, 0, 1);

  // crosswind gusts over the fjord, stronger near the summit ring
  state.wind = Math.sin(state.time * .45) * 7 + Math.sin(state.distance * .0011) * 6
    + (state.ringIndex === 3 ? Math.sin(state.time * 1.7) * 8 : 0);

  const targetSpeed = 46 + state.throttle * 128 - (state.flaps ? 16 : 0)
    - (state.gear ? 8 : 0) - (state.brake ? 26 : 0) - pitch * 14;
  state.speed = lerp(state.speed, clamp(targetSpeed, 34, PLANE.maxSpeed), dt * .8);
  state.stall = state.speed < PLANE.stall && state.alt > 170;
  const lift = state.stall ? -190 : pitch * PLANE.climb * clamp(state.speed / PLANE.cruise, .4, 1.25);
  state.vs = lerp(state.vs, lift + (state.throttle - .55) * 90, dt * 2.2);
  state.alt = clamp(state.alt + state.vs * dt, 90, 1500);
  state.bank = lerp(state.bank, roll * .85, dt * 3.4);
  state.pitchVis = lerp(state.pitchVis, pitch, dt * 3);
  state.heading = 90 + state.bank * 26 + state.wind * .35;
  state.x = clamp(state.x + (roll * .62 + state.wind * .006) * dt, -1.15, 1.15);
  state.distance += state.speed * dt * .92;
  state.fuel = Math.max(0, state.fuel - dt * PLANE.fuelBurn * (.45 + state.throttle));
  if (state.fuel <= 0) { state.throttle = 0; say('Fuel dry — glide for the strip!'); }

  // terrain scrape: low over the shores costs hull
  if (state.alt <= 150 && Math.abs(state.x) > .82) {
    state.hull -= dt * 16;
    say('Pine tops! Climb or centre the fjord!');
    if (state.hull <= 0) return finish(false, 'The mail plane clipped the pines and settled on the shore.');
  }

  const ring = ROUTE[state.ringIndex];
  if (ring && state.distance >= ring.at) {
    const centred = Math.abs(state.x - ring.x) <= PLANE.ringRadius;
    const level = Math.abs(state.alt - ring.alt) <= PLANE.ringAltBand;
    if (centred && level) {
      const clean = Math.abs(state.x - ring.x) < .14 && Math.abs(state.alt - ring.alt) < 80;
      state.ringsHit++; state.score += SCORE.ring + (clean ? SCORE.cleanRing : 0);
      say(clean ? `✉ ${ring.name} — dead centre! +${SCORE.ring + SCORE.cleanRing}` : `✉ ${ring.name} delivered! +${SCORE.ring}`);
    } else {
      state.hull -= 6;
      say(`Missed ${ring.name} — mail sack dropped short. Hull -6`);
    }
    state.ringIndex++;
    if (state.ringIndex >= ROUTE.length) say('All mail dropped — land eastbound on the ice strip!', 4);
  }

  if (!ring || state.ringIndex >= ROUTE.length) {
    if (state.distance >= STRIP.at) {
      const gentle = state.alt < 330 && state.vs > -260;
      const slow = state.speed < 104;
      const aligned = Math.abs(state.x) < .42 && Math.abs(state.heading - STRIP.heading) < 22;
      if (state.gear && state.flaps && gentle && slow && aligned) {
        return finish(true, 'All six mail rings threaded and a gentle touchdown on the ice strip.');
      }
      const why = !state.gear ? 'gear still up' : !state.flaps ? 'flaps still up'
        : !slow ? 'far too fast' : !aligned ? 'off the strip centreline' : 'dropped in too hard';
      return finish(false, `The landing went wrong: ${why}. The mail is safe, the floats are not.`);
    }
  }
  if (state.alt <= 95 && state.distance > 400 && state.ringIndex < ROUTE.length) {
    return finish(false, 'You ditched in the fjord with mail still aboard.');
  }
}

function draw() {
  const t = state.time;
  drawSky(ctx, t, state.bank);
  drawTerrain(ctx, state, t);
  ROUTE.forEach((ring, i) => { if (i >= state.ringIndex) drawRing(ctx, state, ring, t, i === state.ringIndex); });
  if (state.ringIndex >= ROUTE.length) drawStrip(ctx, state, t);
  drawPlane(ctx, state, t);
  drawHud(ctx, state, t);
  if (state.mode === 'title') drawTitle(ctx, state, t);
  if (state.mode === 'end') drawEnd(ctx, state);
  if (state.paused) {
    ctx.fillStyle = 'rgba(4,14,26,.5)'; ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 54px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('PAUSED — press P to fly on', 640, 370);
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, .05);
  last = now;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

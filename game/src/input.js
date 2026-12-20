// Keyboard and mouse input for the mail plane.
export const keys = new Set();
export const mouse = { x: 0.5, y: 0.5, active: false };
export function bindInput(canvas, onKey) {
  addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
    keys.add(e.key.toLowerCase());
    onKey(e.key.toLowerCase());
  });
  addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) / r.width;
    mouse.y = (e.clientY - r.top) / r.height;
    mouse.active = true;
  });
  canvas.addEventListener('pointerdown', () => onKey('start'));
}
export function steer() {
  let roll = 0, pitch = 0;
  if (keys.has('arrowleft') || keys.has('a')) roll -= 1;
  if (keys.has('arrowright') || keys.has('d')) roll += 1;
  if (keys.has('arrowup')) pitch += 1;
  if (keys.has('arrowdown')) pitch -= 1;
  if (mouse.active && roll === 0) roll = Math.max(-1, Math.min(1, (mouse.x - 0.5) * 2.4));
  if (mouse.active && pitch === 0) pitch = Math.max(-1, Math.min(1, (0.52 - mouse.y) * 2.2));
  return { roll, pitch };
}

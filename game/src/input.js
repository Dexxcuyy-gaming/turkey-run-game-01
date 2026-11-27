// Turkey Run — keyboard and mouse input. The game registers clickable buttons
// (menu / restart) as rectangles; input reports clicks against them. Keys are
// read edge-triggered so a held Space does not auto-repeat a jump.
export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set(); // keys pressed since the last consume
  let click = null; // {x, y} in canvas coordinates, consumed once
  let buttons = [];

  function canvasPos(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 720,
    };
  }

  window.addEventListener('keydown', (event) => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) {
      event.preventDefault();
    }
    if (!event.repeat) pressed.add(event.code);
    keys.add(event.code);
  });
  window.addEventListener('keyup', (event) => keys.delete(event.code));
  window.addEventListener('blur', () => { keys.clear(); pressed.clear(); });

  canvas.addEventListener('pointerdown', (event) => {
    click = canvasPos(event);
  });

  return {
    // true only on the frame the key went down
    wasPressed(code) {
      if (pressed.has(code)) { pressed.delete(code); return true; }
      return false;
    },
    isDown(code) { return keys.has(code); },
    // returns the click point, or null; clicking a registered button returns its id
    takeClick() {
      const point = click;
      click = null;
      if (!point) return null;
      for (const button of buttons) {
        if (point.x >= button.x && point.x <= button.x + button.w &&
            point.y >= button.y && point.y <= button.y + button.h) {
          return { id: button.id, x: point.x, y: point.y };
        }
      }
      return { id: null, x: point.x, y: point.y };
    },
    // the current frame's buttons (replaced every render)
    setButtons(list) { buttons = list; },
    // jump / slide intents, from keys or from a click anywhere while playing
    jumpQueued() {
      return this.wasPressed('Space') || this.wasPressed('ArrowUp') || this.wasPressed('KeyW');
    },
    slideQueued() {
      return this.wasPressed('ArrowDown') || this.wasPressed('KeyS');
    },
    pauseQueued() { return this.wasPressed('KeyP') || this.wasPressed('Escape'); },
    muteQueued() { return this.wasPressed('KeyM'); },
    anyKey() { return pressed.size > 0; },
  };
}

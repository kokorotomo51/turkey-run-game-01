// Keyboard and mouse input for Gobble Gallop. The game reads a single shared
// input snapshot every frame; buttons are canvas rectangles the player can
// click, registered by the screen code and hit-tested here.

export const keys = {
  left: false,
  right: false,
  jump: false,
  down: false,
};

// Edge-triggered presses: set true for exactly one frame when the key goes down.
export const pressed = {
  jump: false,
  enter: false,
  pause: false,
  mute: false,
  any: false,
};

const KEYMAP = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  ArrowUp: 'jump',
  KeyW: 'jump',
  Space: 'jump',
  ArrowDown: 'down',
  KeyS: 'down',
};

let mouseX = 0;
let mouseY = 0;
let clicked = false;
let clickConsumed = true;

const buttons = [];

export function registerButton(id, x, y, w, h, onClick) {
  buttons.push({ id, x, y, w, h, onClick });
}

export function clearButtons() {
  buttons.length = 0;
}

export function buttonAt(x, y) {
  for (let i = buttons.length - 1; i >= 0; i--) {
    const b = buttons[i];
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b;
  }
  return null;
}

export function hoverButton(x, y) {
  return buttonAt(x, y) !== null;
}

export function attachInput(canvas, onFirstGesture) {
  const down = (event) => {
    if (event.repeat) return;
    pressed.any = true;
    if (onFirstGesture) onFirstGesture();
    const action = KEYMAP[event.code];
    if (action) {
      if (action === 'jump' && !keys.jump) pressed.jump = true;
      keys[action] = true;
      event.preventDefault();
      return;
    }
    if (event.code === 'Enter' || event.code === 'NumpadEnter') {
      pressed.enter = true;
      event.preventDefault();
      return;
    }
    if (event.code === 'KeyP' || event.code === 'Escape') {
      pressed.pause = true;
      return;
    }
    if (event.code === 'KeyM') {
      pressed.mute = true;
    }
  };
  const up = (event) => {
    const action = KEYMAP[event.code];
    if (action) {
      keys[action] = false;
      event.preventDefault();
    }
  };
  window.addEventListener('keydown', down);
  window.addEventListener('keyup', up);

  const toGameCoords = (event) => {
    const rect = canvas.getBoundingClientRect();
    mouseX = ((event.clientX - rect.left) / rect.width) * canvas.width;
    mouseY = ((event.clientY - rect.top) / rect.height) * canvas.height;
  };
  canvas.addEventListener('mousemove', toGameCoords);
  canvas.addEventListener('mousedown', (event) => {
    toGameCoords(event);
    clicked = true;
    clickConsumed = false;
    if (onFirstGesture) onFirstGesture();
  });
  // A click on the canvas also counts as a jump press while playing.
  canvas.addEventListener('mouseup', () => {
    if (!clickConsumed) {
      clicked = false;
    }
  });
  window.addEventListener('blur', () => {
    keys.left = false;
    keys.right = false;
    keys.jump = false;
    keys.down = false;
  });
}

// Called once per frame after the game has read the snapshot.
export function endFrameInput() {
  pressed.jump = false;
  pressed.enter = false;
  pressed.pause = false;
  pressed.mute = false;
  pressed.any = false;
}

export function mousePosition() {
  return { x: mouseX, y: mouseY };
}

// A click the game has not handled yet: returns its position once, then clears.
export function takeClick() {
  if (!clicked || clickConsumed) return null;
  clickConsumed = true;
  clicked = false;
  const hit = buttonAt(mouseX, mouseY);
  return { x: mouseX, y: mouseY, button: hit };
}

// A click anywhere (not only on a button) counts as a jump while playing.
export function takeCanvasTap() {
  if (!clicked || clickConsumed) return false;
  clickConsumed = true;
  clicked = false;
  return true;
}

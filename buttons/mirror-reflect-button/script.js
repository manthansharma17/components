const area = document.querySelector(".mirror-area");

const button = document.querySelector(".mirror-button");

// ================================
// CONFIGURATION
// ================================

const CONFIG = {
  tiltStrength: 25,
  magneticStrength: 0.15,
  maxMovement: 20,
  reflectionStrength: 35,
  smoothing: 0.12
};

const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
);

// ================================
// ANIMATION STATE
// ================================

const current = {
  x: 50,
  y: 50,
  rotateX: 0,
  rotateY: 0,
  moveX: 0,
  moveY: 0,
  angle: 180
};

const target = { ...current };

let animationId = null;
let pressAnimation = null;
let lastTime = 0;

// ================================
// UTILITY FUNCTIONS
// ================================

function lerp(start, end, amount) {
  return start + (end - start) * amount;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

// ================================
// CURSOR TRACKING
// ================================

area.addEventListener("pointermove", (event) => {

  if (reducedMotion.matches) return;
  if (event.pointerType === "touch") return;

  const rect = area.getBoundingClientRect();

  const x = clamp(
    (event.clientX - rect.left) / rect.width,
    0,
    1
  );

  const y = clamp(
    (event.clientY - rect.top) / rect.height,
    0,
    1
  );

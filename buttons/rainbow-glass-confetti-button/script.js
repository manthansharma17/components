const button = document.querySelector(".rainbow-button");
const canvas = document.getElementById("confetti-canvas");
const ctx = canvas.getContext("2d");

// ================================
// CONFIGURATION
// ================================

const CONFIG = {
  particleCount: 160,
  spread: 140,
  velocity: 14,

  gravity: 0.18,
  friction: 0.985,

  minSize: 4,
  maxSize: 10,

  lifetime: 180,
  maxParticles: 1500,

  colors: [
    "#ff80ab",
    "#ffdb94",
    "#b8ffb0",
    "#8beeff",
    "#a3aaff",
    "#e5a3ff",
    "#ffffff"
  ]
};

let particles = [];
let animationId = null;
let pressAnimation = null;

let width;
let height;
let lastTime = 0;

const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
);

// ================================
// CANVAS RESIZE
// ================================

function resizeCanvas() {
  const dpr = Math.min(
    window.devicePixelRatio || 1,
    2
  );

  width = window.innerWidth;
  height = window.innerHeight;

  canvas.width = width * dpr;
  canvas.height = height * dpr;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

resizeCanvas();

window.addEventListener("resize", resizeCanvas);

// ================================
// CURSOR FOLLOWING GLASS SHINE
// ================================

button.addEventListener("pointermove", (event) => {

  if (reducedMotion.matches) return;

  const rect = button.getBoundingClientRect();

  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;

  button.style.setProperty("--mouse-x", `${x}px`);
  button.style.setProperty("--mouse-y", `${y}px`);

});

function resetShine() {

  button.style.setProperty("--mouse-x", "50%");
  button.style.setProperty("--mouse-y", "50%");

}

button.addEventListener("pointerleave", resetShine);
button.addEventListener("pointercancel", resetShine);

window.addEventListener("blur", resetShine);

// ================================
// RANDOM NUMBER GENERATOR
// ================================

function random(min, max) {

  return Math.random() * (max - min) + min;

}

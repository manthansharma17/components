const canvas = document.getElementById("fire-canvas");
const ctx = canvas.getContext("2d");

const button = document.getElementById("fire-button");

// ================================
// CONFIGURATION
// ================================

const CONFIG = {
  idleEmission: 5,
  hoverEmission: 14,

  flameSize: 20,
  flameHeight: 1.7,

  riseSpeed: 2.5,
  turbulence: 0.65,

  sparkChance: 0.15,
  burstCount: 120,

  intensity: 0.8,
  hue: 15,

  maxParticles: 1000
};

let particles = [];

let isHovering = false;
let animationId = null;
let pressAnimation = null;

let width;
let height;
let lastTime = 0;
let emission = 0;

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
// UTILITY FUNCTIONS
// ================================

function random(min, max) {
  return Math.random() * (max - min) + min;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}
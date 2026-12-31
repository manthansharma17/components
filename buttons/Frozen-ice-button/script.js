const canvas = document.getElementById("ice-canvas");
const ctx = canvas.getContext("2d");

const button = document.getElementById("ice-button");

// ================================
// CONFIGURATION
// ================================

const CONFIG = {
  idleMist: 0.5,
  hoverMist: 3,

  mistSize: 25,
  mistOpacity: 0.18,
  mistSpeed: 0.6,

  shardCount: 100,
  shardSize: 10,
  explosionForce: 9,

  gravity: 0.09,
  friction: 0.985,

  snowflakeChance: 0.15,

  hue: 195,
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

// ================================
// ICE PARTICLE CLASS
// ================================

class IceParticle {

  constructor(x, y, type) {

    this.x = x;
    this.y = y;
    this.type = type;

    this.life = 1;

    this.rotation = random(0, Math.PI * 2);
    this.rotationSpeed = random(-0.12, 0.12);

    this.hue = CONFIG.hue + random(-15, 15);

    this.phase = random(0, Math.PI * 2);

    // Cold mist particles

    if (type === "mist") {

      this.size = random(
        CONFIG.mistSize * 0.3,
        CONFIG.mistSize
      );

      this.vx = random(
        -CONFIG.mistSpeed,
        CONFIG.mistSpeed
      );

      this.vy = random(-0.3, 0.5);

      this.decay = random(0.008, 0.02);

    }

    // Ice fragments and snowflakes

    else {

      const angle = random(
        0,
        Math.PI * 2
      );

      const speed = random(
        1,
        CONFIG.explosionForce
      );

      this.vx = Math.cos(angle) * speed;
      this.vy = Math.sin(angle) * speed;

      this.size = random(
        2,
        CONFIG.shardSize
      );

      this.decay = random(0.008, 0.02);

      // Individual crystalline geometry

      this.vertices = [
        { x: random(-0.2, 0.2), y: -1 },
        { x: random(0.4, 0.9), y: -0.1 },
        { x: random(0.1, 0.6), y: 0.8 },
        { x: random(-0.9, -0.4), y: 0.4 }
      ];

    }

  }

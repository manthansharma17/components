const canvas = document.getElementById("firework-canvas");
const ctx = canvas.getContext("2d");

const button = document.getElementById("firework-button");

// ================================
// CONFIGURATION
// ================================

const CONFIG = {
  rocketCount: 5,
  rocketSpeed: 9,
  rocketSpread: 5,

  explosionParticles: 100,
  explosionForce: 6,

  gravity: 0.045,
  friction: 0.985,

  trailLength: 12,
  glow: 12,

  maxParticles: 2500,
  maxRockets: 60,

  rainbow: true,

  colors: [
    15,   // Orange
    45,   // Gold
    180,  // Cyan
    220,  // Blue
    280,  // Purple
    330   // Pink
  ]
};

let rockets = [];
let particles = [];

let animationId = null;
let pressAnimation = null;
let lastTime = 0;

let width;
let height;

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

function getHue() {

  if (CONFIG.rainbow) {
    return random(0, 360);
  }

  return CONFIG.colors[
    Math.floor(Math.random() * CONFIG.colors.length)
  ];

}

// ================================
// CURSOR FOLLOWING GLASS SHINE
// ================================

button.addEventListener("pointermove", (event) => {

  if (reducedMotion.matches) return;

  const rect = button.getBoundingClientRect();

  button.style.setProperty(
    "--mouse-x",
    `${event.clientX - rect.left}px`
  );

  button.style.setProperty(
    "--mouse-y",
    `${event.clientY - rect.top}px`
  );

});

function resetShine() {
  button.style.setProperty("--mouse-x", "50%");
  button.style.setProperty("--mouse-y", "50%");
}

button.addEventListener("pointerleave", resetShine);
button.addEventListener("pointercancel", resetShine);

// ================================
// ROCKET CLASS
// ================================

class Rocket {

  constructor(x, y) {

    this.x = x;
    this.y = y;

    this.vx = random(
      -CONFIG.rocketSpread,
      CONFIG.rocketSpread
    );

    this.vy = -random(
      CONFIG.rocketSpeed * 0.6,
      CONFIG.rocketSpeed
    );

    this.hue = getHue();

    this.life = random(18, 35);

    this.trail = [];

    this.size = random(1.5, 2.5);

  }

  update(dt) {

    this.trail.push({
      x: this.x,
      y: this.y
    });

    if (this.trail.length > CONFIG.trailLength) {
      this.trail.shift();
    }

    this.x += this.vx * dt;
    this.y += this.vy * dt;

    this.vy += 0.08 * dt;

    this.life -= dt;

  }

  draw() {

    drawGlow(
      this.x,
      this.y,
      this.hue,
      this.size,
      1,
      this.trail
    );

  }

  explode() {

    for (let i = 0;
         i < CONFIG.explosionParticles;
         i++) {

      particles.push(
        new Spark(
          this.x,
          this.y,
          this.hue
        )
      );

    }

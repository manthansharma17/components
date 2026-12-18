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

// ================================
// CONFETTI PARTICLE CLASS
// ================================

class Confetti {

  constructor(x, y) {

    this.x = x;
    this.y = y;

    // Random explosion direction

    const spread = CONFIG.spread * Math.PI / 180;

    const angle =
      -Math.PI / 2 +
      random(-spread / 2, spread / 2);

    const speed = random(
      CONFIG.velocity * 0.35,
      CONFIG.velocity
    );

    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;

    // Random particle dimensions

    this.width = random(
      CONFIG.minSize,
      CONFIG.maxSize
    );

    this.height = this.width * random(0.6, 1.5);

    // Rainbow colors

    this.color = CONFIG.colors[
      Math.floor(Math.random() * CONFIG.colors.length)
    ];

    // Particle rotation

    this.rotation = random(0, Math.PI * 2);
    this.rotationSpeed = random(-0.2, 0.2);

    // Simulated 3D paper flipping

    this.flip = random(0, Math.PI * 2);
    this.flipSpeed = random(0.05, 0.18);

    // Side-to-side floating motion

    this.sway = random(0, Math.PI * 2);
    this.swaySpeed = random(0.03, 0.08);

    // Particle lifetime

    this.life = random(
      CONFIG.lifetime * 0.6,
      CONFIG.lifetime
    );

    this.maxLife = this.life;

    // Random particle shape

    this.shape = Math.floor(random(0, 4));

  }

  // ==============================
  // PARTICLE PHYSICS
  // ==============================

  update(dt) {

    // Air resistance

    this.vx *= Math.pow(CONFIG.friction, dt);
    this.vy *= Math.pow(CONFIG.friction, dt);

    // Gravity

    this.vy += CONFIG.gravity * dt;

    // Floating motion

    this.sway += this.swaySpeed * dt;

    // Update position

    this.x += (
      this.vx + Math.sin(this.sway) * 0.4
    ) * dt;

    this.y += this.vy * dt;

    // Rotation and flipping

    this.rotation += this.rotationSpeed * dt;
    this.flip += this.flipSpeed * dt;

    // Reduce lifetime

    this.life -= dt;

  }

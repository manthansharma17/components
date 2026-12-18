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

   // ==============================
  // DRAW PARTICLES
  // ==============================

  draw() {

    ctx.save();

    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);

    // 3D paper flipping effect

    ctx.scale(Math.cos(this.flip), 1);

    // Smooth fade out

    ctx.globalAlpha = Math.max(
      0,
      Math.min(1, (this.life / this.maxLife) * 3)
    );

    ctx.fillStyle = this.color;

    switch (this.shape) {

      // Rectangle

      case 0:

        ctx.fillRect(
          -this.width / 2,
          -this.height / 2,
          this.width,
          this.height
        );

        break;

      // Circle

      case 1:

        ctx.beginPath();

        ctx.arc(
          0,
          0,
          this.width / 2,
          0,
          Math.PI * 2
        );

        ctx.fill();

        break;

      // Triangle

      case 2:

        ctx.beginPath();

        ctx.moveTo(0, -this.height / 2);

        ctx.lineTo(
          this.width / 2,
          this.height / 2
        );

        ctx.lineTo(
          -this.width / 2,
          this.height / 2
        );

        ctx.closePath();
        ctx.fill();

        break;

      // Four-point sparkle

      case 3:

        ctx.beginPath();

        ctx.moveTo(0, -this.height / 2);

        ctx.lineTo(
          this.width * 0.15,
          -this.height * 0.15
        );

        ctx.lineTo(this.width / 2, 0);

        ctx.lineTo(
          this.width * 0.15,
          this.height * 0.15
        );

        ctx.lineTo(0, this.height / 2);

        ctx.lineTo(
          -this.width * 0.15,
          this.height * 0.15
        );

        ctx.lineTo(-this.width / 2, 0);

        ctx.lineTo(
          -this.width * 0.15,
          -this.height * 0.15
        );

        ctx.closePath();
        ctx.fill();

        break;

    }

    ctx.restore();

  }

}

// ================================
// ELASTIC BUTTON ANIMATION
// ================================

function animateButton() {

  if (pressAnimation) {
    pressAnimation.cancel();
  }

  pressAnimation = button.animate(
    [
      {
        scale: "1"
      },
      {
        scale: "0.90",
        offset: 0.2
      },
      {
        scale: "1.08",
        offset: 0.55
      },
      {
        scale: "0.98",
        offset: 0.8
      },
      {
        scale: "1"
      }
    ],
    {
      duration: 450,
      easing: "ease-out"
    }
  );

}

// ================================
// CREATE CONFETTI EXPLOSION
// ================================

function burst() {

  if (reducedMotion.matches) return;

  const rect = button.getBoundingClientRect();

  // Confetti originates from button center

  const originX = rect.left + rect.width / 2;
  const originY = rect.top + rect.height / 2;

  animateButton();

  for (let i = 0; i < CONFIG.particleCount; i++) {

    particles.push(
      new Confetti(
        originX + random(-12, 12),
        originY + random(-5, 5)
      )
    );

  }

  // Prevent excessive particle accumulation

  if (particles.length > CONFIG.maxParticles) {

    particles = particles.slice(
      -CONFIG.maxParticles
    );

  }

  // Start animation loop

  if (animationId === null) {

    lastTime = performance.now();

    animationId = requestAnimationFrame(animate);

  }

}

// ================================
// MAIN ANIMATION LOOP
// ================================

function animate(time) {

  // Frame-rate independent animation

  const dt = Math.min(
    (time - lastTime) / (1000 / 60),
    2
  );

  lastTime = time;

  // Clear previous frame

  ctx.clearRect(0, 0, width, height);

  // Remove expired particles

  particles = particles.filter(particle => {

    return (
      particle.life > 0 &&
      particle.y < height + 50 &&
      particle.x > -100 &&
      particle.x < width + 100
    );

  });

  // Update and render particles

  particles.forEach(particle => {

    particle.update(dt);
    particle.draw();

  });

  // Continue only while particles exist

  if (particles.length > 0) {

    animationId = requestAnimationFrame(animate);

  } else {

    animationId = null;

    ctx.clearRect(0, 0, width, height);

  }

}
// ================================
// BUTTON CLICK EVENT
// ================================

button.addEventListener("click", burst);

// ================================
// REDUCED MOTION SUPPORT
// ================================

reducedMotion.addEventListener("change", () => {

  if (reducedMotion.matches) {

    if (animationId !== null) {

      cancelAnimationFrame(animationId);

    }

    if (pressAnimation) {

      pressAnimation.cancel();

    }

    animationId = null;
    particles = [];

    resetShine();

    ctx.clearRect(0, 0, width, height);

  }

});
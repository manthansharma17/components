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
// Limit particle accumulation

    if (particles.length > CONFIG.maxParticles) {

      particles = particles.slice(
        -CONFIG.maxParticles
      );

    }

  }

}

// ================================
// FIREWORK SPARK CLASS
// ================================

class Spark {

  constructor(x, y, hue) {

    this.x = x;
    this.y = y;

    // Explosion in all directions

    const angle = random(0, Math.PI * 2);

    const speed = random(
      0.5,
      CONFIG.explosionForce
    );

    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;

    this.hue = hue + random(-25, 25);

    this.size = random(0.6, 1.8);

    this.life = 1;

    this.decay = random(0.008, 0.018);

    this.trail = [];

    this.twinkle = random(0, Math.PI * 2);

  }

  update(dt) {

    this.trail.push({
      x: this.x,
      y: this.y
    });

    if (this.trail.length > CONFIG.trailLength) {

      this.trail.shift();

    }

    // Air resistance

    this.vx *= Math.pow(CONFIG.friction, dt);
    this.vy *= Math.pow(CONFIG.friction, dt);

    // Gravity

    this.vy += CONFIG.gravity * dt;

    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Twinkling effect

    this.twinkle += 0.3 * dt;

    // Gradually fade

    this.life -= this.decay * dt;

  }

  draw() {

    const flicker =
      0.7 + Math.sin(this.twinkle) * 0.3;

    const opacity =
      Math.max(0, this.life * flicker);

    drawGlow(
      this.x,
      this.y,
      this.hue,
      this.size,
      opacity,
      this.trail
    );

  }

}

// ================================
// DRAW GLOWING PARTICLES
// ================================

function drawGlow(x, y, hue, size, alpha, trail) {

  ctx.save();

  // Draw fading particle trails

  for (let i = 1; i < trail.length; i++) {

    const progress = i / trail.length;

    ctx.beginPath();

    ctx.moveTo(
      trail[i - 1].x,
      trail[i - 1].y
    );

    ctx.lineTo(
      trail[i].x,
      trail[i].y
    );

    ctx.strokeStyle = `
      hsla(${hue}, 100%, 65%, ${alpha * progress * 0.6})
    `;

    ctx.lineWidth = size * progress;

    ctx.lineCap = "round";

    ctx.stroke();

  }

  // Outer glow

  const glowRadius = size * 5;

  const gradient = ctx.createRadialGradient(
    x, y, 0,
    x, y, glowRadius
  );

  gradient.addColorStop(
    0,
    `hsla(${hue}, 100%, 90%, ${alpha})`
  );

  gradient.addColorStop(
    0.25,
    `hsla(${hue}, 100%, 65%, ${alpha * 0.6})`
  );

  gradient.addColorStop(
    1,
    `hsla(${hue}, 100%, 50%, 0)`
  );

  ctx.fillStyle = gradient;

  ctx.beginPath();

  ctx.arc(
    x,
    y,
    glowRadius,
    0,
    Math.PI * 2
  );

  ctx.fill();

  // Bright particle core

  ctx.shadowBlur = CONFIG.glow;

  ctx.shadowColor =
    `hsl(${hue}, 100%, 65%)`;

  ctx.fillStyle =
    `hsla(${hue}, 100%, 90%, ${alpha})`;

  ctx.beginPath();

  ctx.arc(
    x,
    y,
    size,
    0,
    Math.PI * 2
  );

  ctx.fill();

  ctx.restore();

}

// ================================
// BUTTON PRESS ANIMATION
// ================================

function animateButton() {

  if (pressAnimation) {
    pressAnimation.cancel();
  }

  pressAnimation = button.animate(
    [
      { scale: "1" },
      { scale: "0.9", offset: 0.2 },
      { scale: "1.08", offset: 0.55 },
      { scale: "1" }
    ],
    {
      duration: 400,
      easing: "ease-out"
    }
  );

}

// ================================
// LAUNCH FIREWORKS
// ================================

function launchFireworks() {

  if (reducedMotion.matches) return;

  const rect = button.getBoundingClientRect();

  const originX = rect.left + rect.width / 2;
  const originY = rect.top + rect.height / 2;

  animateButton();

  for (let i = 0; i < CONFIG.rocketCount; i++) {

    rockets.push(
      new Rocket(
        originX + random(-15, 15),
        originY
      )
    );

  }

  rockets = rockets.slice(-CONFIG.maxRockets);

  if (animationId === null) {

    lastTime = performance.now();

    animationId = requestAnimationFrame(animate);

  }

}

// ================================
// MAIN ANIMATION LOOP
// ================================

function animate(time) {

  const dt = Math.min(
    (time - lastTime) / (1000 / 60),
    2
  );

  lastTime = time;

  ctx.clearRect(0, 0, width, height);

  // Additive blending creates luminous sparks

  ctx.globalCompositeOperation = "lighter";

  // Update rockets

  rockets = rockets.filter(rocket => {

    rocket.update(dt);
    rocket.draw();

    if (rocket.life <= 0 || rocket.y < 30) {

      rocket.explode();

      return false;

    }

    return true;

  });

  // Update firework particles

  particles = particles.filter(particle => {

    particle.update(dt);

    if (
      particle.life <= 0 ||
      particle.y > height + 50 ||
      particle.x < -100 ||
      particle.x > width + 100
    ) {

      return false;

    }

    particle.draw();

    return true;

  });

  ctx.globalCompositeOperation = "source-over";

  // Stop rendering when no particles remain

  if (rockets.length || particles.length) {

    animationId = requestAnimationFrame(animate);

  } else {

    animationId = null;

    ctx.clearRect(0, 0, width, height);

  }

}

// ================================
// CLICK EVENT
// ================================

button.addEventListener("click", launchFireworks);

// ================================
// ACCESSIBILITY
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

    rockets = [];
    particles = [];

    resetShine();

    ctx.clearRect(0, 0, width, height);

  }

});
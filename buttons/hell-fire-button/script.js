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
// ================================
// FIRE PARTICLE CLASS
// ================================

class FireParticle {

  constructor(x, y, burst = false) {

    this.x = x;
    this.y = y;

    this.isSpark =
      burst || Math.random() < CONFIG.sparkChance;

    const heat = isHovering ? 1.6 : 1;

    this.vx = random(-0.8, 0.8);

    this.vy = -random(
      0.5,
      CONFIG.riseSpeed
    ) * heat;

    this.size = random(
      CONFIG.flameSize * 0.3,
      CONFIG.flameSize
    );

    this.life = 1;

    this.decay = random(0.015, 0.035);

    this.phase = random(0, Math.PI * 2);
    this.phaseSpeed = random(0.05, 0.15);

    this.hue = CONFIG.hue + random(-8, 8);

    this.rotation = random(-0.3, 0.3);

    // Small glowing embers

    if (this.isSpark) {

      this.size = random(0.7, 2.2);
      this.vy *= 1.7;
      this.decay *= 0.6;

    }

    // Explosive sparks on click

    if (burst) {

      const angle = random(
        -Math.PI,
        0
      );

      const speed = random(2, 12);

      this.vx = Math.cos(angle) * speed;
      this.vy = Math.sin(angle) * speed;

      this.decay = random(0.008, 0.022);

    }

  }

  // ==============================
  // UPDATE PARTICLE PHYSICS
  // ==============================

  update(dt) {

    this.phase += this.phaseSpeed * dt;

    const turbulence =
      Math.sin(this.phase) * CONFIG.turbulence;

    this.x += (this.vx + turbulence) * dt;
    this.y += this.vy * dt;

    this.vx *= Math.pow(0.98, dt);

    if (this.isSpark) {

      this.vy += 0.025 * dt;

    } else {

      this.size += 0.08 * dt;
      this.vy -= 0.008 * dt;

    }

    this.life -= this.decay * dt;

  }

  // ==============================
  // DRAW PARTICLE
  // ==============================

  draw() {

    const alpha = clamp(this.life, 0, 1);

    if (alpha <= 0) return;

    if (this.isSpark) {

      this.drawSpark(alpha);

    } else {

      this.drawFlame(alpha);

    }

  }

  // ==============================
  // DRAW SOFT FLAMES
  // ==============================

  drawFlame(alpha) {

    ctx.save();

    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);

    ctx.scale(
      0.7,
      CONFIG.flameHeight
    );

    const radius =
      this.size * (1.3 - alpha * 0.4);

    const gradient = ctx.createRadialGradient(
      0, 0, 0,
      0, 0, radius
    );

    // Hot yellow-white core

    gradient.addColorStop(
      0,
      `hsla(
        ${this.hue + 35 * alpha},
        100%,
        ${40 + alpha * 50}%,
        ${alpha * CONFIG.intensity}
      )`
    );
// Orange middle layer

    gradient.addColorStop(
      0.3,
      `hsla(
        ${this.hue + 15},
        100%,
        55%,
        ${alpha * 0.5 * CONFIG.intensity}
      )`
    );

    // Red outer layer

    gradient.addColorStop(
      0.65,
      `hsla(
        ${this.hue},
        100%,
        40%,
        ${alpha * 0.18}
      )`
    );

    // Transparent edges

    gradient.addColorStop(
      1,
      `hsla(${this.hue}, 100%, 30%, 0)`
    );

    ctx.fillStyle = gradient;

    ctx.beginPath();

    ctx.arc(
      0,
      0,
      radius,
      0,
      Math.PI * 2
    );

    ctx.fill();

    ctx.restore();

  }

  // ==============================
  // DRAW GLOWING EMBERS
  // ==============================

  drawSpark(alpha) {

    ctx.save();

    const flicker =
      0.75 + Math.sin(this.phase * 3) * 0.25;

    ctx.globalAlpha = alpha * flicker;

    ctx.shadowBlur = 10;

    ctx.shadowColor =
      `hsl(${this.hue + 20}, 100%, 60%)`;

    ctx.strokeStyle =
      `hsl(${this.hue + 25}, 100%, 75%)`;

    ctx.lineWidth = this.size;
    ctx.lineCap = "round";

    // Short glowing motion trail

    ctx.beginPath();

    ctx.moveTo(
      this.x - this.vx * 2,
      this.y - this.vy * 2
    );

    ctx.lineTo(this.x, this.y);

    ctx.stroke();

    ctx.restore();

  }

}

// ================================
// EMIT FLAMES FROM BUTTON
// ================================

function emitFlames(count) {

  const rect = button.getBoundingClientRect();

  for (let i = 0; i < count; i++) {

    const x = random(
      rect.left + 8,
      rect.right - 8
    );

    const y = rect.top + random(-3, 8);

    particles.push(
      new FireParticle(x, y)
    );

  }

}

// ================================
// FIRE BURST ON CLICK
// ================================

function fireBurst() {

  if (reducedMotion.matches) return;

  const rect = button.getBoundingClientRect();

  for (let i = 0; i < CONFIG.burstCount; i++) {

    particles.push(
      new FireParticle(

        rect.left + rect.width / 2
          + random(-rect.width * 0.4,
                    rect.width * 0.4),

        rect.top + random(-5, 10),

        true

      )
    );

  }

  if (pressAnimation) {
    pressAnimation.cancel();
  }

  pressAnimation = button.animate(
    [
      { scale: "1" },
      { scale: "0.91", offset: 0.2 },
      { scale: "1.08", offset: 0.55 },
      { scale: "1" }
    ],
    {
      duration: 400,
      easing: "ease-out"
    }
  );

}

button.addEventListener("click", fireBurst);

// ================================
// HOVER INTENSITY
// ================================

button.addEventListener("pointerenter", () => {

  isHovering = true;

});

function resetHover() {

  isHovering = false;

  button.style.setProperty("--mouse-x", "50%");
  button.style.setProperty("--mouse-y", "50%");

}

button.addEventListener("pointerleave", resetHover);
button.addEventListener("pointercancel", resetHover);

window.addEventListener("blur", resetHover);

// ================================
// CURSOR HEAT REFLECTION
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

// ================================
// MAIN ANIMATION LOOP
// ================================

function animate(time) {

  if (reducedMotion.matches || document.hidden) {

    animationId = null;

    return;

  }

  const dt = clamp(
    (time - lastTime) / (1000 / 60),
    0,
    2
  );

  lastTime = time;

  ctx.clearRect(0, 0, width, height);

  // Emit more fire while hovering

  const rate = isHovering
    ? CONFIG.hoverEmission
    : CONFIG.idleEmission;

  emission += rate * dt;

  const count = Math.floor(emission);

  emission -= count;

  emitFlames(count);

  // Limit particle count for performance

  if (particles.length > CONFIG.maxParticles) {

    particles = particles.slice(
      -CONFIG.maxParticles
    );

  }

  // Additive blending creates luminous fire

  ctx.globalCompositeOperation = "lighter";

  particles = particles.filter(particle => {

    particle.update(dt);

    if (
      particle.life <= 0 ||
      particle.y < -100 ||
      particle.y > height + 100 ||
      particle.x < -100 ||
      particle.x > width + 100
    ) {

      return false;

    }

    particle.draw();

    return true;

  });

  ctx.globalCompositeOperation = "source-over";

  animationId = requestAnimationFrame(animate);

}

// ================================
// START AND STOP ANIMATION
// ================================

function startAnimation() {

  if (
    animationId !== null ||
    reducedMotion.matches ||
    document.hidden
  ) return;

  lastTime = performance.now();

  animationId = requestAnimationFrame(animate);

}

function stopAnimation() {

  if (animationId !== null) {

    cancelAnimationFrame(animationId);

  }

  animationId = null;

  particles = [];
  emission = 0;

  ctx.clearRect(0, 0, width, height);

}

// Pause when browser tab is hidden

document.addEventListener("visibilitychange", () => {

  if (document.hidden) {

    stopAnimation();

  } else {

    startAnimation();

  }

});

// Reduced motion support

reducedMotion.addEventListener("change", () => {

  if (reducedMotion.matches) {

    stopAnimation();

    if (pressAnimation) {
      pressAnimation.cancel();
    }

    resetHover();

  } else {

    startAnimation();

  }

});

startAnimation();
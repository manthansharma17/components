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
// ==============================
  // UPDATE PARTICLE PHYSICS
  // ==============================

  update(dt) {

    this.phase += 0.05 * dt;

    if (this.type === "mist") {

      this.x += (
        this.vx +
        Math.sin(this.phase) * 0.3
      ) * dt;

      this.y += this.vy * dt;

      // Mist expands as it dissipates

      this.size += 0.15 * dt;

    } else {

      // Air resistance

      this.vx *= Math.pow(CONFIG.friction, dt);
      this.vy *= Math.pow(CONFIG.friction, dt);

      // Gravity

      this.vy += CONFIG.gravity * dt;

      this.x += this.vx * dt;
      this.y += this.vy * dt;

      this.rotation += this.rotationSpeed * dt;

    }

    this.life -= this.decay * dt;

  }

  // ==============================
  // DRAW PARTICLE
  // ==============================

  draw() {

    const alpha = clamp(this.life, 0, 1);

    if (alpha <= 0) return;

    if (this.type === "mist") {

      this.drawMist(alpha);

    } else if (this.type === "snowflake") {

      this.drawSnowflake(alpha);

    } else {

      this.drawShard(alpha);

    }

  }

  // ==============================
  // TRANSPARENT COLD MIST
  // ==============================

  drawMist(alpha) {

    ctx.save();

    ctx.translate(this.x, this.y);

    // Flattened mist shape

    ctx.scale(1.8, 0.65);

    const gradient = ctx.createRadialGradient(
      0, 0, 0,
      0, 0, this.size
    );

    gradient.addColorStop(
      0,
      `hsla(
        ${this.hue},
        80%,
        90%,
        ${alpha * CONFIG.mistOpacity}
      )`
    );

    gradient.addColorStop(
      0.4,
      `hsla(
        ${this.hue},
        70%,
        80%,
        ${alpha * CONFIG.mistOpacity * 0.5}
      )`
    );

    gradient.addColorStop(
      1,
      `hsla(${this.hue}, 80%, 70%, 0)`
    );

    ctx.fillStyle = gradient;

    ctx.beginPath();

    ctx.arc(
      0,
      0,
      this.size,
      0,
      Math.PI * 2
    );

    ctx.fill();

    ctx.restore();

  }

  // ==============================
  // CRYSTALLINE ICE FRAGMENTS
  // ==============================

  drawShard(alpha) {

    ctx.save();

    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);

    ctx.globalAlpha = alpha;

    // Simulate reflective ice facets

    const gradient = ctx.createLinearGradient(
      -this.size,
      -this.size,
      this.size,
      this.size
    );

    gradient.addColorStop(
      0,
      "#ffffff"
    );

    gradient.addColorStop(
      0.35,
      `hsla(${this.hue}, 90%, 85%, 0.9)`
    );

    gradient.addColorStop(
      0.7,
      `hsla(${this.hue}, 90%, 55%, 0.4)`
    );

    gradient.addColorStop(
      1,
      "#e5faff"
    );

    ctx.fillStyle = gradient;

    ctx.strokeStyle =
      `hsla(${this.hue}, 100%, 95%, 0.8)`;

    ctx.lineWidth = 0.6;

    ctx.shadowBlur = 6;

    ctx.shadowColor =
      `hsl(${this.hue}, 100%, 70%)`;

    // Draw irregular crystal shape

    ctx.beginPath();

    this.vertices.forEach((vertex, index) => {

      const x = vertex.x * this.size;
      const y = vertex.y * this.size;

      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }

    });

    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner crystal facet

    ctx.beginPath();

    ctx.moveTo(
      this.vertices[0].x * this.size,
      this.vertices[0].y * this.size
    );

    ctx.lineTo(0, 0);

    ctx.lineTo(
      this.vertices[2].x * this.size,
      this.vertices[2].y * this.size
    );

    ctx.stroke();

    ctx.restore();

  }

   // ==============================
  // SIX-POINT SNOWFLAKES
  // ==============================

  drawSnowflake(alpha) {

    ctx.save();

    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);

    ctx.globalAlpha = alpha;

    ctx.strokeStyle = "#e5faff";
    ctx.lineWidth = 0.8;
    ctx.lineCap = "round";

    ctx.shadowBlur = 5;
    ctx.shadowColor = "#8edfff";

    for (let i = 0; i < 6; i++) {

      ctx.save();

      ctx.rotate(i * Math.PI / 3);

      // Main branch

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -this.size);

      // Smaller branches

      ctx.moveTo(0, -this.size * 0.5);

      ctx.lineTo(
        -this.size * 0.25,
        -this.size * 0.75
      );

      ctx.moveTo(0, -this.size * 0.5);

      ctx.lineTo(
        this.size * 0.25,
        -this.size * 0.75
      );

      ctx.stroke();

      ctx.restore();

    }

    ctx.restore();

  }

}

// ================================
// CONTINUOUS MIST EMISSION
// ================================

function emitMist(count) {

  const rect = button.getBoundingClientRect();

  for (let i = 0; i < count; i++) {

    particles.push(
      new IceParticle(
        random(rect.left, rect.right),
        rect.bottom + random(-5, 5),
        "mist"
      )
    );

  }

}

// ================================
// ICE SHATTER ON CLICK
// ================================

function shatter() {

  if (reducedMotion.matches) return;

  const rect = button.getBoundingClientRect();

  for (let i = 0; i < CONFIG.shardCount; i++) {

    const type =
      Math.random() < CONFIG.snowflakeChance
        ? "snowflake"
        : "shard";

    particles.push(
      new IceParticle(
        random(rect.left, rect.right),
        random(rect.top, rect.bottom),
        type
      )
    );

  }

  // Additional cold mist burst

  emitMist(25);

  // Elastic click animation

  if (pressAnimation) {
    pressAnimation.cancel();
  }

  pressAnimation = button.animate(
    [
      { scale: "1" },
      { scale: "0.91", offset: 0.2 },
      { scale: "1.07", offset: 0.55 },
      { scale: "0.98", offset: 0.8 },
      { scale: "1" }
    ],
    {
      duration: 450,
      easing: "ease-out"
    }
  );

}

button.addEventListener("click", shatter);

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
// CURSOR FOLLOWING REFLECTION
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

  // More mist while hovering

  const rate = isHovering
    ? CONFIG.hoverMist
    : CONFIG.idleMist;

  emission += rate * dt;

  const count = Math.floor(emission);

  emission -= count;

  emitMist(count);

  // Limit particles for performance

  particles = particles.slice(
    -CONFIG.maxParticles
  );

  // Update and draw particles

  particles = particles.filter(particle => {

    particle.update(dt);

    if (
      particle.life <= 0 ||
      particle.y > height + 100 ||
      particle.y < -100 ||
      particle.x < -100 ||
      particle.x > width + 100
    ) {

      return false;

    }

    particle.draw();

    return true;

  });

  animationId = requestAnimationFrame(animate);

}

// ================================
// START AND STOP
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
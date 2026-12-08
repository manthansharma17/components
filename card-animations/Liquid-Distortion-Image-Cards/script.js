const cards = document.querySelectorAll(".card");

const definitions = document.getElementById(
  "filter-definitions"
);

const SVG_NS = "http://www.w3.org/2000/svg";

const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
);

// Animation configuration
const maxDistortion = 65;
const sensitivity = 2.5;
const smoothness = 0.12;
const decay = 0.95;

cards.forEach((card, index) => {

  const image = card.querySelector("img");
  const filterId = `liquid-filter-${index}`;
  // Create independent SVG filter
  const filter = document.createElementNS(
    SVG_NS, "filter"
  );

  filter.setAttribute("id", filterId);
  filter.setAttribute("x", "-30%");
  filter.setAttribute("y", "-30%");
  filter.setAttribute("width", "160%");
  filter.setAttribute("height", "160%");

  // Generate procedural noise
  const turbulence = document.createElementNS(
    SVG_NS, "feTurbulence"
  );

  turbulence.setAttribute("type", "fractalNoise");
  turbulence.setAttribute("baseFrequency", "0.025 0.04");
  turbulence.setAttribute("numOctaves", "2");
  turbulence.setAttribute("seed", index + 3);
  turbulence.setAttribute("result", "noise");

  // Distort image using noise
  const displacement = document.createElementNS(
    SVG_NS, "feDisplacementMap"
  );

  displacement.setAttribute("in", "SourceGraphic");
  displacement.setAttribute("in2", "noise");
  displacement.setAttribute("scale", "0");
  displacement.setAttribute("xChannelSelector", "R");
  displacement.setAttribute("yChannelSelector", "G");

  filter.appendChild(turbulence);
  filter.appendChild(displacement);
  definitions.appendChild(filter);

  image.style.filter = `url(#${filterId})`;

  // Animation state
  let currentStrength = 0;
  let targetStrength = 0;

  let previousX = null;
  let previousY = null;
  let previousTime = null;

  let phase = 0;
  let frame = null;

  function lerp(start, end, amount) {
    return start + (end - start) * amount;
  }

    // Animation loop
  function animate() {

    if (reducedMotion.matches) {
      currentStrength = 0;
      targetStrength = 0;
      displacement.setAttribute("scale", "0");
      frame = null;
      return;
    }

    currentStrength = lerp(
      currentStrength,
      targetStrength,
      smoothness
    );

    phase += 0.035;

    const frequencyX =
      0.025 + Math.sin(phase) * 0.008;

    const frequencyY =
      0.04 + Math.cos(phase) * 0.01;

    turbulence.setAttribute(
      "baseFrequency",
      `${frequencyX} ${frequencyY}`
    );
  displacement.setAttribute(
      "scale",
      currentStrength.toFixed(2)
    );

    // Gradually reduce distortion
    targetStrength *= decay;

    if (
      currentStrength > 0.1 ||
      targetStrength > 0.1
    ) {
      frame = requestAnimationFrame(animate);
    } else {
      currentStrength = 0;
      targetStrength = 0;

      displacement.setAttribute("scale", "0");

      frame = null;
    }
  }

  function startAnimation() {
    if (frame === null && !reducedMotion.matches) {
      frame = requestAnimationFrame(animate);
    }
  }
// Cursor velocity tracking
  card.addEventListener("pointermove", event => {

    if (reducedMotion.matches) return;

    const now = performance.now();

    let velocity = 0;

    if (previousX !== null && previousTime !== null) {

      const deltaX = event.clientX - previousX;
      const deltaY = event.clientY - previousY;

      const distance = Math.hypot(deltaX, deltaY);
      const elapsed = Math.max(now - previousTime, 1);

      // Normalize movement to approximately 60 FPS
      velocity = distance / elapsed * 16.67;
    }

    targetStrength = Math.min(
      maxDistortion,
      12 + velocity * sensitivity
    );

    previousX = event.clientX;
    previousY = event.clientY;
    previousTime = now;

    startAnimation();

  });
 // Initial ripple
  card.addEventListener("pointerenter", () => {

    if (reducedMotion.matches) return;

    targetStrength = 30;

    startAnimation();

  });
// Restore original image
  function reset() {

    targetStrength = 0;

    previousX = null;
    previousY = null;
    previousTime = null;

    startAnimation();
  }

  card.addEventListener("pointerleave", reset);
  card.addEventListener("pointercancel", reset);

  card.addEventListener("pointerup", event => {
    if (event.pointerType !== "mouse") {
      reset();
    }
  });
  // Keyboard accessibility
  card.addEventListener("focus", () => {
    if (reducedMotion.matches) return;

    targetStrength = 30;
    startAnimation();
  });

  card.addEventListener("blur", reset);

});
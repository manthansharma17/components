const cards = document.querySelectorAll(".card");

const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
);

const revealRadius = 110;
const smoothness = 0.14;

// Linear interpolation
function lerp(start, end, amount) {
  return start + (end - start) * amount;
}

cards.forEach(card => {

  let currentX = card.clientWidth / 2;
  let currentY = card.clientHeight / 2;
  let currentRadius = 0;

  let targetX = currentX;
  let targetY = currentY;
  let targetRadius = 0;

  let frame = null;

  function render() {

    const amount = reducedMotion.matches
      ? 1
      : smoothness;

    currentX = lerp(currentX, targetX, amount);
    currentY = lerp(currentY, targetY, amount);

    currentRadius = lerp(
      currentRadius,
      targetRadius,
      amount
    );

    card.style.setProperty("--x", `${currentX}px`);
    card.style.setProperty("--y", `${currentY}px`);

    card.style.setProperty(
      "--radius",
      `${currentRadius}px`
    );

    const isMoving =
      Math.abs(currentX - targetX) > 0.1 ||
      Math.abs(currentY - targetY) > 0.1 ||
      Math.abs(currentRadius - targetRadius) > 0.1;
          if (isMoving) {
      frame = requestAnimationFrame(render);
    } else {

      currentX = targetX;
      currentY = targetY;
      currentRadius = targetRadius;

      card.style.setProperty("--x", `${currentX}px`);
      card.style.setProperty("--y", `${currentY}px`);
      card.style.setProperty(
        "--radius",
        `${currentRadius}px`
      );

      frame = null;
    }
  }

  function animate() {
    if (frame === null) {
      frame = requestAnimationFrame(render);
    }
  }

  function updatePosition(event) {

    const rect = card.getBoundingClientRect();

    targetX = event.clientX - rect.left;
    targetY = event.clientY - rect.top;

    animate();
  }

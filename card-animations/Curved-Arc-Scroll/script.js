const gallery = document.querySelector(".gallery");
const cards = [...document.querySelectorAll(".card")];

const counter = document.getElementById("counter");
const progressBar = document.querySelector(".progress-bar");

const prevButton = document.getElementById("prev");
const nextButton = document.getElementById("next");

const totalCards = cards.length;

const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
);

// Animation configuration
const curveStrength = 0.32;
const smoothness = 0.075;
const scrollSensitivity = 0.0035;

// Gallery state
let current = 2;
let target = 2;

let animationFrame = null;
let snapTimer = null;

// Drag state
let isDragging = false;
let startX = 0;
let dragOrigin = 0;
let pointerId = null;

// Restrict gallery boundaries
function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

// Smooth interpolation
function lerp(start, end, amount) {
  return start + (end - start) * amount;
}

// Responsive spacing
function getSpacing() {

  if (window.innerWidth < 480) {
    return 180;
  }

  if (window.innerWidth < 768) {
    return 220;
  }

  return 275;
}

// Render curved card positions
function render() {

  const spacing = getSpacing();

  const radius = spacing / curveStrength;

  cards.forEach((card, index) => {

    const offset = index - current;

    // Calculate position along circular arc
    const angle = offset * curveStrength;

    const x = Math.sin(angle) * radius;

    const y = (1 - Math.cos(angle)) * radius;

    // Convert radians to degrees
    const rotation = angle * (180 / Math.PI);

    // Cards become smaller away from center
    const scale = Math.max(
      0.72,
      1 - Math.abs(offset) * 0.045
    );

     // Reduce opacity away from center
    const opacity = Math.max(
      0.25,
      1 - Math.abs(offset) * 0.13
    );

    card.style.transform = `
      translate(-50%, -50%)
      translate3d(${x}px, ${y}px, 0)
      rotate(${rotation}deg)
      scale(${scale})
    `;

    card.style.opacity = opacity;

    card.style.zIndex =
      100 - Math.round(Math.abs(offset) * 10);

  });

  // Update counter
  const activeIndex = Math.round(current);

  counter.textContent =
    `${String(activeIndex + 1).padStart(2, "0")} / ${String(totalCards).padStart(2, "0")}`;

  // Update progress indicator
  progressBar.style.width =
    `${((current + 1) / totalCards) * 100}%`;

  prevButton.disabled = target <= 0;
  nextButton.disabled = target >= totalCards - 1;

}

// Animation loop
function animate() {

  const amount = reducedMotion.matches
    ? 1
    : smoothness;

  current = lerp(current, target, amount);

  if (Math.abs(target - current) < 0.001) {
    current = target;
  }

  render();

  if (current !== target) {
    animationFrame = requestAnimationFrame(animate);
  } else {
    animationFrame = null;
  }

}

// Start animation when needed
function startAnimation() {

  if (animationFrame === null) {
    animationFrame = requestAnimationFrame(animate);
  }

}

// Update target position
function moveTo(value) {

  target = clamp(value, 0, totalCards - 1);

  startAnimation();

}

// Snap to nearest card
function snapToCard() {
  moveTo(Math.round(target));
}

// Mouse wheel scrolling
gallery.addEventListener("wheel", event => {

  if (event.ctrlKey) return;

  let delta =
    Math.abs(event.deltaX) > Math.abs(event.deltaY)
      ? event.deltaX
      : event.deltaY;

  // Normalize wheel delta units
  if (event.deltaMode === 1) delta *= 16;
  if (event.deltaMode === 2) delta *= gallery.clientHeight;

  // Allow normal page scrolling at gallery boundaries
  if (
    (target <= 0 && delta < 0) ||
    (target >= totalCards - 1 && delta > 0)
  ) {
    return;
  }

  event.preventDefault();

  moveTo(
    target + delta * scrollSensitivity
  );

  clearTimeout(snapTimer);

  snapTimer = setTimeout(snapToCard, 180);

}, { passive: false });

// Mouse and touch dragging
gallery.addEventListener("pointerdown", event => {

  if (!event.isPrimary || event.button !== 0) return;

  clearTimeout(snapTimer);

  isDragging = true;

  startX = event.clientX;
  dragOrigin = target;
  pointerId = event.pointerId;

  gallery.setPointerCapture(pointerId);

});

gallery.addEventListener("pointermove", event => {

  if (!isDragging || event.pointerId !== pointerId) {
    return;
  }

  const distance = startX - event.clientX;

  moveTo(
    dragOrigin + distance / getSpacing()
  );

});

// End drag
function endDrag(event) {

  if (!isDragging || event.pointerId !== pointerId) {
    return;
  }

  isDragging = false;

  if (gallery.hasPointerCapture(pointerId)) {
    gallery.releasePointerCapture(pointerId);
  }

  pointerId = null;

  snapToCard();

}

gallery.addEventListener("pointerup", endDrag);
gallery.addEventListener("pointercancel", endDrag);
gallery.addEventListener("lostpointercapture", endDrag);

// Navigation buttons
nextButton.addEventListener("click", () => {

  clearTimeout(snapTimer);

  moveTo(Math.round(target) + 1);

});

prevButton.addEventListener("click", () => {

  clearTimeout(snapTimer);

  moveTo(Math.round(target) - 1);

});

// Keyboard navigation
gallery.addEventListener("keydown", event => {

  if (event.key === "ArrowRight") {

    event.preventDefault();

    moveTo(Math.round(target) + 1);

  }

  if (event.key === "ArrowLeft") {

    event.preventDefault();

    moveTo(Math.round(target) - 1);

  }

  if (event.key === "Home") {

    event.preventDefault();

    moveTo(0);

  }

  if (event.key === "End") {

    event.preventDefault();

    moveTo(totalCards - 1);

  }

});
// Responsive repositioning
window.addEventListener("resize", render);

// Initialize gallery
render();
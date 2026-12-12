const wrappers = [
  ...document.querySelectorAll(".card-wrapper")
];

const backToTop = document.getElementById("back-to-top");

const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
);

// Animation configuration
const scaleStrength = 0.055;
const brightnessStrength = 0.16;

let frame = null;

// Restrict values between minimum and maximum
function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

// Calculate responsive sticky offsets
function setupCards() {

  const mobile = window.innerWidth <= 600;

  const baseOffset = mobile ? 15 : 60;
  const stackSpacing = mobile ? 10 : 22;

  wrappers.forEach((wrapper, index) => {

    const stickyTop =
      baseOffset + index * stackSpacing;

    wrapper.style.setProperty(
      "--sticky-top",
      `${stickyTop}px`
    );

  });

  updateCards();

}
// Calculate animation based on scroll position
function updateCards() {

  frame = null;

  wrappers.forEach((wrapper, index) => {

    const card = wrapper.querySelector(".card");

    const nextWrapper = wrappers[index + 1];

    // Last card remains at full size
    if (!nextWrapper || reducedMotion.matches) {

      card.style.setProperty("--scale", 1);
      card.style.setProperty("--brightness", 1);

      return;

    }

    const nextRect =
      nextWrapper.getBoundingClientRect();

    const currentRect =
      wrapper.getBoundingClientRect();

    const nextStickyTop = parseFloat(
      getComputedStyle(nextWrapper).top
    );

    // Distance before the next card starts stacking
    const distance =
      nextRect.top - nextStickyTop;

    // Calculate progress between 0 and 1
    const progress = clamp(
      1 - distance / currentRect.height,
      0,
      1
    );
// Scale down previous card
    const scale =
      1 - progress * scaleStrength;

    // Darken previous card
    const brightness =
      1 - progress * brightnessStrength;

    card.style.setProperty(
      "--scale",
      scale.toFixed(4)
    );

    card.style.setProperty(
      "--brightness",
      brightness.toFixed(4)
    );

  });

}

// Optimize scroll events
function handleScroll() {

  if (frame === null) {

    frame = requestAnimationFrame(updateCards);

  }

}

window.addEventListener(
  "scroll",
  handleScroll,
  { passive: true }
);

window.addEventListener(
  "resize",
  setupCards
);

reducedMotion.addEventListener(
  "change",
  setupCards
);

// Back to top button
backToTop.addEventListener("click", () => {

  window.scrollTo({
    top: 0,
    behavior: reducedMotion.matches
      ? "instant"
      : "smooth"
  });

});

// Initialize
setupCards();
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

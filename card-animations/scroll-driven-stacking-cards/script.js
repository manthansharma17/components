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
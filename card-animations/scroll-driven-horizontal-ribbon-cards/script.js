const section = document.querySelector(".ribbon-section");
const sticky = document.querySelector(".sticky-container");
const track = document.querySelector(".ribbon-track");

const cards = [...document.querySelectorAll(".card")];

const progressBar = document.querySelector(".progress-bar");
const percentage = document.getElementById("percentage");
const backToTop = document.getElementById("back-to-top");

const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
);

// Animation configuration

const waveAmplitude = 35;
const waveFrequency = 0.85;
const rotationStrength = 7;
const parallaxStrength = 15;
const scrollSpeed = 1.3;
const waveSpeed = 5;
const smoothness = 0.09;

// Animation state

let maxDistance = 0;

let currentProgress = 0;
let targetProgress = 0;

let animationFrame = null;
let previousTime = null;

// Restrict values

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

// Smooth interpolation

function lerp(start, end, amount) {
  return start + (end - start) * amount;
}
// Calculate horizontal travel distance

function setupRibbon() {

  if (reducedMotion.matches) {

    section.style.height = "auto";
    track.style.transform = "none";

    return;
  }

  maxDistance = Math.max(
    0,
    track.scrollWidth - sticky.clientWidth
  );

  // Convert horizontal distance into vertical scroll space

  section.style.height = `
    ${sticky.offsetHeight + maxDistance * scrollSpeed}px
  `;

  updateScrollProgress();

}

// Calculate scroll progress

function updateScrollProgress() {

  if (reducedMotion.matches) return;

  const rect = section.getBoundingClientRect();

  const scrollableDistance =
    section.offsetHeight - sticky.offsetHeight;

  targetProgress = scrollableDistance > 0
    ? clamp(-rect.top / scrollableDistance, 0, 1)
    : 0;

  startAnimation();

}

// Render ribbon

function render() {

  // Horizontal movement

  const horizontalPosition =
    -currentProgress * maxDistance;

  track.style.transform = `
    translate3d(${horizontalPosition}px, 0, 0)
  `;

  // Responsive wave amplitude

  const amplitude = window.innerWidth < 768
    ? waveAmplitude * 0.55
    : waveAmplitude;

  cards.forEach((card, index) => {

    const phase =
      index * waveFrequency -
      currentProgress * waveSpeed;

    // Vertical wave movement

    const y =
      Math.sin(phase) * amplitude;

    // Card rotation

    const rotation =
      Math.cos(phase) * rotationStrength;

    card.style.transform = `
      translate3d(0, ${y}px, 0)
      rotate(${rotation}deg)
    `;

    // Image parallax

    const image = card.querySelector("img");

    const parallax =
      Math.sin(phase) * parallaxStrength;

    image.style.transform = `
      translate3d(${parallax}px, 0, 0)
      scale(1.15)
    `;

  });

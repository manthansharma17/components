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

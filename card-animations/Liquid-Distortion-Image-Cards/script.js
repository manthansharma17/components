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

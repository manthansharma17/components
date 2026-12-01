const text = document.querySelector(".distort-text");
const words = text.querySelectorAll(".word");

const letters = [];

const radius = 130;
const maxDisplacement = 35;

// Convert each character into an individual span
words.forEach((word) => {

  const characters = [...word.textContent];

  word.textContent = "";

  characters.forEach((character) => {

    const span = document.createElement("span");

    span.className = "char";
    span.textContent = character === " " ? "\u00A0" : character;

    word.appendChild(span);

    letters.push({
      element: span,
      x: 0,
      y: 0,
      rotation: 0,
      scale: 1
    });

  });

});

let mouseX = -1000;
let mouseY = -1000;

let animationFrame = null;

const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

// Track cursor
window.addEventListener("pointermove", (event) => {

  mouseX = event.clientX;
  mouseY = event.clientY;

});

// Reset when cursor leaves the page
document.addEventListener("pointerleave", () => {

  mouseX = -1000;
  mouseY = -1000;

});

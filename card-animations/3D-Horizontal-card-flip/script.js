const cards = [...document.querySelectorAll(".card")];
const carousel = document.querySelector(".carousel");
const pagination = document.querySelector(".pagination");
const counter = document.getElementById("counter");
const autoplayButton = document.getElementById("autoplay");

let activeIndex = 0;
let timer = null;
let isPlaying = !window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

const total = cards.length;

// Create pagination dots
cards.forEach((card, index) => {
  const dot = document.createElement("button");

  dot.className = "dot";
  dot.setAttribute("aria-label", `Show card ${index + 1}`);

  dot.addEventListener("click", () => {
    goTo(index);
  });

  pagination.appendChild(dot);
});

const dots = [...document.querySelectorAll(".dot")];

// Update 3D card positions
function renderCarousel() {
  const spacing = window.innerWidth < 600 ? 125 : 230;

  cards.forEach((card, index) => {
    let offset = index - activeIndex;

    // Infinite circular positioning
    if (offset > total / 2) offset -= total;
    if (offset < -total / 2) offset += total;

    const distance = Math.abs(offset);

    const x = offset * spacing;
    const z = -distance * 180;
    const rotation = offset * -32;
    const scale = 1 - distance * 0.12;

    card.style.transform = `
      translate(-50%, -50%)
      translateX(${x}px)
      translateZ(${z}px)
      rotateY(${rotation}deg)
      scale(${scale})
    `;

    card.style.zIndex = total - distance;
    card.style.opacity = 1 - distance * 0.25;
    card.style.filter = `brightness(${1 - distance * 0.22})`;

    card.classList.toggle("active", offset === 0);
  });

  dots.forEach((dot, index) => {
    dot.classList.toggle("active", index === activeIndex);
    dot.setAttribute("aria-current", index === activeIndex);
  });

  counter.textContent =
    `${String(activeIndex + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
}

// Navigate to a specific card
function goTo(index) {
  activeIndex = (index + total) % total;
  renderCarousel();
  startAutoplay();
}

function nextCard() {
  goTo(activeIndex + 1);
}

function prevCard() {
  goTo(activeIndex - 1);
}

document.getElementById("next")
  .addEventListener("click", nextCard);

document.getElementById("prev")
  .addEventListener("click", prevCard);

// Click and keyboard selection
let suppressClick = false;

cards.forEach((card, index) => {
  card.addEventListener("click", () => {
    if (!suppressClick) goTo(index);
  });

  card.addEventListener("keydown", event => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      goTo(index);
    }
  });
});

// Keyboard navigation
document.addEventListener("keydown", event => {
  if (event.key === "ArrowRight") nextCard();
  if (event.key === "ArrowLeft") prevCard();
});

// Autoplay
function stopAutoplay() {
  clearInterval(timer);
  timer = null;
}

function startAutoplay() {
  stopAutoplay();

  if (isPlaying) {
    timer = setInterval(() => {
      activeIndex = (activeIndex + 1) % total;
      renderCarousel();
    }, 3500);
  }
}

function updateAutoplayButton() {
  autoplayButton.textContent =
    isPlaying ? "PAUSE II" : "PLAY ▶";
}

autoplayButton.addEventListener("click", () => {
  isPlaying = !isPlaying;
  updateAutoplayButton();
  startAutoplay();
});

// Pause while interacting
carousel.addEventListener("mouseenter", stopAutoplay);
carousel.addEventListener("mouseleave", startAutoplay);
carousel.addEventListener("focusin", stopAutoplay);

carousel.addEventListener("focusout", event => {
  if (!carousel.contains(event.relatedTarget)) {
    startAutoplay();
  }
});

// Mouse drag and mobile swipe
let startX = null;
let pointerId = null;

carousel.addEventListener("pointerdown", event => {
  if (!event.isPrimary || event.button !== 0) return;

  startX = event.clientX;
  pointerId = event.pointerId;
  suppressClick = false;

  stopAutoplay();
});
window.addEventListener("pointerup", event => {
  if (startX === null || event.pointerId !== pointerId) return;

  const distance = event.clientX - startX;

  if (Math.abs(distance) > 45) {
    suppressClick = true;

    if (distance < 0) {
      nextCard();
    } else {
      prevCard();
    }

    setTimeout(() => {
      suppressClick = false;
    }, 0);
  }

  startX = null;
  pointerId = null;
  startAutoplay();
});

window.addEventListener("pointercancel", () => {
  startX = null;
  pointerId = null;
  startAutoplay();
});

window.addEventListener("resize", renderCarousel);

// Initialize
renderCarousel();
updateAutoplayButton();
startAutoplay();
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

function animate() {

  if (!prefersReducedMotion) {

    letters.forEach((letter) => {

      const rect = letter.element.getBoundingClientRect();

      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const dx = centerX - mouseX;
      const dy = centerY - mouseY;

      const distance = Math.sqrt(dx * dx + dy * dy);

      let targetX = 0;
      let targetY = 0;
      let targetRotation = 0;
      let targetScale = 1;

      if (distance < radius && distance > 0) {

        const force = (1 - distance / radius);

        const angle = Math.atan2(dy, dx);

        targetX = Math.cos(angle) * force * maxDisplacement;
        targetY = Math.sin(angle) * force * maxDisplacement;

        targetRotation = targetX * 0.25;
        targetScale = 1 + force * 0.25;

      }

      // Smooth interpolation
      letter.x += (targetX - letter.x) * 0.15;
      letter.y += (targetY - letter.y) * 0.15;

      letter.rotation +=
        (targetRotation - letter.rotation) * 0.15;

      letter.scale +=
        (targetScale - letter.scale) * 0.15;

      letter.element.style.transform = `
        translate3d(${letter.x}px, ${letter.y}px, 0)
        rotate(${letter.rotation}deg)
        scale(${letter.scale})
      `;

    });

  }

  animationFrame = requestAnimationFrame(animate);
}

animate();

// Clean up animation when the page is hidden
document.addEventListener("visibilitychange", () => {

  if (document.hidden) {
    cancelAnimationFrame(animationFrame);
  } else {
    animate();
  }

});
const wrappers = document.querySelectorAll(".card-wrapper");

const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
);

wrappers.forEach(wrapper => {

  const card = wrapper.querySelector(".card");

  const maxRotation = 20;
  const magneticStrength = 25;

  let frame = null;

  wrapper.addEventListener("pointermove", event => {

    if (reducedMotion.matches) return;

    // Use the stationary wrapper for stable coordinates
    const rect = wrapper.getBoundingClientRect();

    const mouseX = event.clientX - rect.left;
    const mouseY = event.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    // Normalize cursor position between -1 and 1
    const normalizedX = Math.max(
      -1,
      Math.min(1, (mouseX - centerX) / centerX)
    );

    const normalizedY = Math.max(
      -1,
      Math.min(1, (mouseY - centerY) / centerY)
    );

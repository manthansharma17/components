
const tracks = document.querySelectorAll(".marquee-track");

tracks.forEach((track) => {

  // Save original gallery items
  const originalItems = Array.from(track.children);

  // Duplicate all items
  originalItems.forEach((item) => {
    const clone = item.cloneNode(true);

    // Prevent duplicate images from being announced
    clone.setAttribute("aria-hidden", "true");

    track.appendChild(clone);
  });

});

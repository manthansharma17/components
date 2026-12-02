const panels = document.querySelectorAll(".panel");

function activatePanel(selectedPanel) {
  panels.forEach(panel => {
    panel.classList.toggle("active", panel === selectedPanel);
  });
}

panels.forEach(panel => {
  panel.addEventListener("mouseenter", () => {
    if (window.matchMedia("(hover: hover)").matches) {
      activatePanel(panel);
    }
  });

  panel.addEventListener("click", () => {
    activatePanel(panel);
  });

  panel.addEventListener("focus", () => {
    activatePanel(panel);
  });

  panel.tabIndex = 0;
});
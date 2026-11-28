const navMenu = document.getElementById("navMenu");
const blob = document.getElementById("blob");
const navItems = document.querySelectorAll(".nav-item");

const pageTitle = document.getElementById("pageTitle");
const pageDescription = document.getElementById("pageDescription");

const descriptions = {
  Home: "A smooth navigation experience powered by fluid motion.",
  Explore: "Discover creative ideas and interactive experiences.",
  Projects: "A collection of digital experiments and creative work.",
  About: "Designing meaningful experiences through technology.",
  Contact: "Let's create something extraordinary together."
};

let activeItem = document.querySelector(".nav-item.active");

function moveBlob(item) {
  const menuRect = navMenu.getBoundingClientRect();
  const itemRect = item.getBoundingClientRect();

  const left = itemRect.left - menuRect.left;

  blob.style.left = `${left}px`;
  blob.style.width = `${itemRect.width}px`;
}

function activateItem(item) {

  navItems.forEach((nav) => {
    nav.classList.remove("active");
  });

  item.classList.add("active");

  activeItem = item;

  moveBlob(item);

  const page = item.dataset.page;

  pageTitle.textContent = `${page}.`;
  pageDescription.textContent = descriptions[page];

  // Restart content animation
  const content = document.querySelector(".content");

  content.style.animation = "none";
  void content.offsetWidth;
  content.style.animation = "reveal .6s ease";
}

// Hover interaction
navItems.forEach((item) => {

  item.addEventListener("mouseenter", () => {
    moveBlob(item);
  });

  item.addEventListener("click", () => {
    activateItem(item);
  });

});

// Return blob to active item
navMenu.addEventListener("mouseleave", () => {
  moveBlob(activeItem);
});

// Initial position
window.addEventListener("load", () => {
  moveBlob(activeItem);
});

// Recalculate position after resize
window.addEventListener("resize", () => {
  moveBlob(activeItem);
});
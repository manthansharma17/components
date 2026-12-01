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

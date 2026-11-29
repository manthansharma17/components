
const cards = document.querySelectorAll(".flip-card");

cards.forEach((card) => {

  card.addEventListener("click", () => {

    // Toggle the flip state
    card.classList.toggle("flipped");

  });

});

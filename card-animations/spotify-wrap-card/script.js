const names = ['Aparna Rai', 'Bucci', 'Bubbu', 'Kum Kum', 'Shree'];
const deck = document.querySelector('#deck');
const statusLine = document.querySelector('#status');
const order = names.map((_, i) => i);
const cards = names.map((name, i) => {
  const card = document.querySelector('#template').content.firstElementChild.cloneNode(true);
  card.querySelector('.name').textContent = name;
  card.querySelector('.initials').textContent = name.split(' ').map(word => word[0]).join('');
  card.querySelector('.serial').textContent = 'Collection card · 0' + (i + 1);
  card.querySelector('.signature').textContent = name + ' · 0' + (i + 1) + ' / 05';
  card.querySelector('.empty-back').textContent = 'Choose a photo for ' + name + '.';
  card.setAttribute('aria-label', 'Flip ' + name + '’s card');
  deck.append(card);
  return card;
});
function flip(card, back) {
  card.classList.toggle('flipped', back);
  card.setAttribute('aria-pressed', String(back));
  card.querySelector('.face:not(.back)').setAttribute('aria-hidden', String(back));
  card.querySelector('.back').setAttribute('aria-hidden', String(!back));
}
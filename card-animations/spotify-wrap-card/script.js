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
function render() {
  order.forEach((index, depth) => {
    const card = cards[index];
    card.style.setProperty('--x', depth * 10 + 'px');
    card.style.setProperty('--y', depth * 6 + 'px');
    card.style.setProperty('--angle', depth * .55 + 'deg');
    card.style.zIndex = 5 - depth;
    card.inert = depth > 0;
    flip(card, false);
  });
  statusLine.textContent = names[order[0]] + ' · Card ' + (order[0] + 1) + ' of 5';
}
let moving = false;
async function browse(direction) {
  if (moving) return;
  moving = true;
  settleHover();
  const outgoing = cards[order[0]];
  const focused = outgoing === document.activeElement;
  const center = {transform:'translate(0,0) rotate(0)', opacity:1};
  const away = {transform:'translate(-95%, -3%) rotate(-14deg)', opacity:0};
  const timing = {duration:matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 300, fill:'both', easing:'ease-out'};
  let animation;
  try {
    if (direction > 0) {
      animation = outgoing.animate([center, away], timing);
      await animation.finished;
      order.push(order.shift());
      render();
    } else {
      order.unshift(order.pop());
      render();
      animation = cards[order[0]].animate([away, center], timing);
      await animation.finished;
    }
  } finally {
    animation?.cancel();
    moving = false;
    if (focused) cards[order[0]].focus({preventScroll:true});
  }
}

function render() {
  order.forEach((index, depth) => {
    const card = cards[index];
    card.style.setProperty('--x', depth * 10 + 'px');
    card.style.setProperty('--y', depth * 6 + 'px');
    card.style.setProperty('--angle', depth * .55 + 'deg');
    card.style.zIndex = 5 - depth;
    card.inert = depth > 0;
    flip(card, false);
  });
  statusLine.textContent = names[order[0]] + ' · Card ' + (order[0] + 1) + ' of 5';
}

let moving = false;
async function browse(direction) {
  if (moving) return;
  moving = true;
  settleHover();
  const outgoing = cards[order[0]];
  const focused = outgoing === document.activeElement;
  const center = {transform:'translate(0,0) rotate(0)', opacity:1};
  const away = {transform:'translate(-95%, -3%) rotate(-14deg)', opacity:0};
  const timing = {duration:matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 300, fill:'both', easing:'ease-out'};
  let animation;
  try {
    if (direction > 0) {
      animation = outgoing.animate([center, away], timing);
      await animation.finished;
      order.push(order.shift());
      render();
    } else {
      order.unshift(order.pop());
      render();
      animation = cards[order[0]].animate([away, center], timing);
      await animation.finished;
    }
  } finally {
    animation?.cancel();
    moving = false;
    if (focused) cards[order[0]].focus({preventScroll:true});
  }
}
document.querySelector('#prev').onclick = () => browse(-1);
document.querySelector('#next').onclick = () => browse(1);
let start = null;
let swiped = false;
deck.onpointerdown = e => {
  if (!e.isPrimary || moving || e.button !== 0) return;
  start = {x:e.clientX, y:e.clientY, id:e.pointerId};
  swiped = false;
  cards[order[0]].setPointerCapture(e.pointerId);
};
function settleHover() {
  for (const property of ['--pitch','--yaw','--lift','--shadow-x','--shadow-y','--light','--high']) {
    cards[order[0]].style.removeProperty(property);
  }
}
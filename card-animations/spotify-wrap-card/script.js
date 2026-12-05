const names = ['Seedhe Maut', 'Kendrik Lamar', 'Karan Aujla', 'Doja Cat', 'The Weeknd'];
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
deck.onpointermove = e => {
  if (!e.isPrimary || moving || e.pointerType === 'touch') return;
  const card = cards[order[0]];
  const bounds = card.getBoundingClientRect();
  const x = (e.clientX - bounds.left) / bounds.width;
  const y = (e.clientY - bounds.top) / bounds.height;
  if (x < 0 || x > 1 || y < 0 || y > 1) return settleHover();
  card.style.setProperty('--light', x * 100 + '%');
  card.style.setProperty('--high', y * 100 + '%');
  card.style.setProperty('--pitch', (.5 - y) * 16 + 'deg');
  card.style.setProperty('--yaw', (x - .5) * 18 + 'deg');
  card.style.setProperty('--lift', '-5px');
  card.style.setProperty('--shadow-x', (.5 - x) * 13 + 'px');
  card.style.setProperty('--shadow-y', 10 + (.5 - y) * 8 + 'px');
};
deck.onpointerleave = settleHover;
deck.onpointerup = e => {
  if (!start || start.id !== e.pointerId) return;
  const dx = e.clientX - start.x;
  swiped = Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - start.y);
  start = null;
  if (swiped) browse(dx < 0 ? 1 : -1);
};
deck.onpointercancel = () => { settleHover(); start = null; swiped = true; };
deck.onclick = e => {
  if (moving || (swiped && e.detail)) return;
  const card = cards[order[0]];
  flip(card, !card.classList.contains('flipped'));
};
document.onkeydown = e => {
  if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
  if (e.target.isContentEditable || e.target.closest?.('textarea,select,input:not([type="file"])')) return;
  if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
  e.preventDefault();
  browse(e.key === 'ArrowRight' ? 1 : -1);
};
document.querySelector('#photos').onchange = e => {
  const files = Array.from(e.target.files).slice(0, 5);
  const first = files.length === 5 ? 0 : order[0];
  files.forEach((file, offset) => {
    const index = (first + offset) % 5;
    const card = cards[index];
    const image = card.querySelector('img');
    const backPhoto = card.querySelector('.back-photo');
    const emptyBack = card.querySelector('.empty-back');
    const oldUrl = image.getAttribute('src');
    const initials = card.querySelector('.initials');
    image.onload = () => {
      image.hidden = false;
      initials.hidden = true;
      backPhoto.src = image.src;
      backPhoto.alt = 'Photo for ' + names[index];
      backPhoto.hidden = false;
      emptyBack.hidden = true;
    };
    image.onerror = () => {
      backPhoto.removeAttribute('src');
      backPhoto.hidden = true;
      emptyBack.hidden = false;
      image.hidden = true;
      initials.hidden = false;
      statusLine.textContent = 'Could not display ' + file.name + '. Try a JPG or PNG.';
    };
    image.src = URL.createObjectURL(file);
    if (oldUrl) URL.revokeObjectURL(oldUrl);
    flip(card, false);
  });
  e.target.value = '';
};
render();

const sky = document.querySelector('.sky');
for (let row = 0; row < 7; row++) {
  for (let col = 0; col < 6; col++) {
    const star = document.createElement('i');
    star.style.left = ((col + Math.random()) / 6 * 100) + '%';
    star.style.top = ((row + Math.random()) / 7 * 100) + '%';
    star.style.setProperty('--size', (3 + Math.random() * 7) + 'px');
    star.style.setProperty('--period', (2 + Math.random() * 3) + 's');
    star.style.setProperty('--delay', (-Math.random() * 6) + 's');
    sky.append(star);
  }
}

window.onSpotifyIframeApiReady = api => {
  api.createController(document.querySelector('#music-slot'), {
    uri: 'spotify:track:0UV5zxRMz6AO4ZwUOZNIKI', width:'100%', height:80
  }, controller => {
    const startButton = document.querySelector('#start-song');
    const gestures = new AbortController();
    const options = { capture:true, signal:gestures.signal };
    let ready = false;

    function requestPlay() {
      if (ready) controller.play();
    }

    function started() {
      gestures.abort();
      startButton.hidden = true;
    }

    controller.addListener('playback_started', started);
    controller.addListener('playback_update', event => {
      if (event.data.isPaused === false && event.data.position > 0) started();
    });
    controller.addListener('ready', () => {
      ready = true;
      startButton.hidden = gestures.signal.aborted;
      if (!gestures.signal.aborted) requestPlay();
    });

    document.addEventListener('pointerup', requestPlay, options);
    document.addEventListener('keydown', event => {
      if (!event.repeat && !event.ctrlKey && !event.metaKey && !event.altKey &&
          ['ArrowRight', 'ArrowLeft', 'Enter', ' '].includes(event.key)) requestPlay();
    }, options);
    startButton.addEventListener('click', event => {
      if (event.detail === 0) requestPlay();
    }, options);
  });
};
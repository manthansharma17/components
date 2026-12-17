// Customize the transition here. Durations are in milliseconds.
const openMs  =  1050;
const closeMs  =  850;
const distortion  =  0.57;
const background  =  'background.png';


const canvas = document.querySelector('canvas'), ctx = canvas.getContext('2d');
const picker = document.querySelector('input'), button = document.querySelector('button');
let media = document.querySelector('#media');
button.onclick = () => picker.click();
picker.onchange = () => {
  const file = picker.files[0];
  if (!file)return;
  const video = file.type.startsWith('video/');
  const next = document.createElement(video?'video':'img');
  next.id = 'media';
  next.muted = true;
  next.loop = true;
  next.playsInline = true;
  next.onerror = () => {URL.revokeObjectURL(next.src);
  alert('Please try another image or a browser-compatible video.')};
  next[video?'onloadeddata':'onload'] = () => {
      next.onloadeddata = next.onload = null;
      if (media.src.startsWith('blob:'))URL.revokeObjectURL(media.src);
      media.replaceWith(next);
      media = next;
      if (video)next.play().catch(() => {});

  };
  next.src = URL.createObjectURL(file);
  picker.value = '';
};

// A low-resolution alpha field keeps the underlying media at full resolution.
let w, h, frame, field, noise, progress = 0, target = 0, raf = 0, lastTime = 0;
const trigger = document.querySelector('#reveal');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const touch = matchMedia('(hover: none)');

function resize() {
  const scale = Math.min(1, 980/Math.max(innerWidth, innerHeight));
  w = canvas.width = Math.round(innerWidth*scale);
  h = canvas.height = Math.round(innerHeight*scale);
  frame = ctx.createImageData(w, h);
  field = new Float32Array(w*h);
  noise = new Float32Array(w*h);
  for (let i = 0;i<w*h;i++) {
      const g = Math.random()*10-5;
      frame.data.set([235+g, 234+g, 230+g, 255], i*4);
  }
  // Smooth random values at several scales form the ragged liquid edge.
  for (const [size, amp] of [[.19, .38], [.085, .21], [.035, .09], [.014, .032]]) {
      const d = Math.max(3, Math.min(w, h)*size), cols = Math.ceil(w/d)+2;
      const grid = Float32Array.from({length:cols*(Math.ceil(h/d)+2)}, () => Math.random()*2-1);
      for (let y = 0;y<h;y++)for (let x = 0;x<w;x++) {
          let u = x/d, v = y/d, k = Math.floor(u)+Math.floor(v)*cols;
          u%=1;
          v%=1;
          u*=u*(3-2*u);
          v*=v*(3-2*v);
          noise[y*w+x]+=amp*((1-v)*(grid[k]*(1-u)+grid[k+1]*u)+v*(grid[k+cols]*(1-u)+grid[k+cols+1]*u));
      }
  }
  // Each pixel opens at a different point in the transition.
  const diagonal = Math.hypot(w, h)/2;
  let max = 0;
  for (let y = 0, k = 0;y<h;y++)for (let x = 0;x<w;x++, k++) {
      const distance = Math.hypot(x-w/2, y-h/2)/diagonal;
      const edge = Math.min(1, distance*4);
      field[k] = Math.max(distance*.24, distance+noise[k]*distortion*edge);
      max = Math.max(max, field[k]);
  }
  for (let i = 0;i<field.length;i++)field[i] = .012+.976*field[i]/max;
  render();
}


function render() {
  const level = progress*progress*(3-2*progress);
  for (let i = 0;i<field.length;i++) {
      frame.data[i*4+3] = 128+(field[i]-level)*25000;
  }
  ctx.putImageData(frame, 0, 0);
}

function animate(now) {
  const step = Math.max(0, now-lastTime)/(target ? openMs : closeMs);
  lastTime = now;
  progress = target?Math.min(1, progress+step):Math.max(0, progress-step);
  render();
  raf = progress===target?0:requestAnimationFrame(animate);
}

function reveal(open) {
  target = Number(open);
  trigger.classList.toggle('active', open);
  trigger.textContent = touch.matches?(open?'Tap to hide':'Tap to reveal'):'Hover to reveal';
  if (reduced.matches) {
      cancelAnimationFrame(raf);
      raf = 0;
      progress = target;
      render();
  }else if (!raf && progress!==target) {
      lastTime = performance.now();
      raf = requestAnimationFrame(animate);
  }
}
// Only this button controls the page mask.
trigger.onpointerenter = e => {if (e.pointerType!=='touch')reveal(true)};
trigger.onpointerleave = e => {if (e.pointerType!=='touch')reveal(false)};
trigger.onfocus = () => {if (trigger.matches(':focus-visible')&&!touch.matches)reveal(true)};
trigger.onblur = () => reveal(false);
trigger.onclick = e => {if (e.pointerType==='touch'||touch.matches||e.detail===0)reveal(!target)};
addEventListener('resize', resize);
resize();
reveal(false);
media.src  =  background;
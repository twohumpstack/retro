// mtravisano.io: 2026 rebuild
// Replaces jQuery 1.3.2, jQuery Easing, Galleriffic, opacityrollover and Highslide.
// Scrolling between sections needs no JavaScript at all now: plain links + scroll-behavior: smooth.

// Lets the CSS know JavaScript is running (see ".js .viewer__thumbs .caption").
document.documentElement.classList.add('js');

const desktop = window.matchMedia('(min-width: 40rem)');   // same 40rem (640px) breakpoint as the CSS
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- Site nav ---------- */
const nav = document.querySelector('.site-nav');
const navToggle = document.querySelector('.nav-toggle');
const scrim = document.querySelector('.nav-scrim');

function setDrawer(open) {
  nav.toggleAttribute('data-open', open);
  navToggle.setAttribute('aria-expanded', String(open));
  scrim.hidden = !open;
  if (open) nav.querySelector('a').focus();   // put keyboard focus inside the menu
}

navToggle.addEventListener('click', () => setDrawer(!nav.hasAttribute('data-open')));
scrim.addEventListener('click', () => setDrawer(false));

// Picking a link on a phone closes the menu.
nav.addEventListener('click', (event) => {
  if (event.target.closest('a') && !desktop.matches) setDrawer(false);
});

// Esc closes the menu and returns focus to the button.
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && nav.hasAttribute('data-open')) {
    setDrawer(false);
    navToggle.focus();
  }
});

// Tabbing out of the open menu (past "reset", or back past the button)
// closes it, so keyboard focus never lands on the blurred page behind.
document.addEventListener('focusin', (event) => {
  if (nav.hasAttribute('data-open') &&
      !nav.contains(event.target) && event.target !== navToggle) {
    setDrawer(false);
  }
});

// If the window is resized past the breakpoint, don't leave the menu open.
desktop.addEventListener('change', () => {
  if (nav.hasAttribute('data-open')) setDrawer(false);
});

/* ---------- Which section is on screen? ----------
   IntersectionObserver watches the sections and tells us when one
   crosses the middle of the screen. The rootMargin shrinks the
   "viewport" it measures against to a thin band across the middle,
   so even a section taller than the screen gets detected. */
const navLinks = [...nav.querySelectorAll('a')];

// Set initial state immediately so the phone menu button doesn't flash on load at the splash.
if (window.scrollY < window.innerHeight * 0.5) {
  document.body.classList.add('at-index');
}

const sectionWatcher = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const id = entry.target.id;
    document.body.classList.toggle('at-index', id === 'index');
    if (id === 'index' && nav.hasAttribute('data-open')) setDrawer(false);
    navLinks.forEach((link) => {
      // The splash isn't a page in the nav, so "reset" never lights up.
      if (id !== 'index' && link.hash === `#${id}`) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  });
}, { rootMargin: '-45% 0px -50% 0px' });

document.querySelectorAll('.panel').forEach((panel) => sectionWatcher.observe(panel));

/* ---------- Design viewer (replaces Galleriffic) ---------- */
const viewer = document.querySelector('[data-viewer]');

if (viewer) {
  const stageImg = viewer.querySelector('.viewer__stage img');
  const stageCaption = viewer.querySelector('.viewer__stage figcaption');
  const count = viewer.querySelector('.viewer__count');
  const thumbs = [...viewer.querySelectorAll('.viewer__thumbs li')];
  let current = 0;

  function showDesign(index) {
    current = (index + thumbs.length) % thumbs.length;
    const li = thumbs[current];
    const link = li.querySelector('a');

    stageImg.src = link.href;
    stageImg.alt = link.querySelector('img').alt;
    stageCaption.innerHTML = li.querySelector('.caption').innerHTML;
    count.textContent = `${current + 1} / ${thumbs.length}`;

    // aria-current marks the selected thumbnail for screen readers,
    // and the CSS uses the same attribute to turn it pink.
    thumbs.forEach((t) => t.removeAttribute('aria-current'));
    li.setAttribute('aria-current', 'true');
  }

  viewer.addEventListener('click', (event) => {
    const thumbLink = event.target.closest('.viewer__thumbs a');
    if (thumbLink) {
      event.preventDefault();
      showDesign(thumbs.indexOf(thumbLink.closest('li')));
      return;
    }
    // closest() finds the button even when the click lands on its arrow icon.
    const step = event.target.closest('[data-step]')?.dataset.step;
    if (step) showDesign(current + Number(step));
  });
}

/* ---------- Photo viewer (replaces Highslide) ---------- */
const lightbox = document.querySelector('.lightbox');
const lbStage = lightbox.querySelector('.lightbox__stage');
const lbImg = lightbox.querySelector('.lightbox__stage img');
const lbCaption = lightbox.querySelector('.lightbox__stage figcaption');
const lbCount = lightbox.querySelector('.lightbox__count');
const playButton = lightbox.querySelector('[data-play]');
const strip = lightbox.querySelector('.lightbox__strip');

const SLIDE_DELAY = 5000;   // was: hs.addSlideshow({ interval: 5000 })
const FADE_DELAY = 200;     // half of the 0.4s opacity transition
let items = [];
let currentPhoto = 0;
let slideshowTimer = null;
let fadeTimer = null;

function swapPhoto(link) {
  lbImg.src = link.href;
  lbImg.alt = link.querySelector('img').alt;
  if (lbImg.complete && lbImg.naturalWidth > 0) {
    lbImg.classList.remove('is-fading');
  }
}

function showPhoto(index) {
  currentPhoto = (index + items.length) % items.length;
  const link = items[currentPhoto];

  clearTimeout(fadeTimer);
  fadeTimer = null;

  const hasImage = lbImg.hasAttribute('src');
  const isSame = hasImage && lbImg.src === link.href;

  if (isSame) {
    lbImg.classList.remove('is-fading');
  } else if (reducedMotion.matches || !hasImage) {
    // No crossfade on initial open or when Reduce Motion is on.
    lbImg.classList.remove('is-fading');
    swapPhoto(link);
  } else {
    // Crossfade: fade out, swap the image, fade back in once it has loaded.
    lbImg.classList.add('is-fading');
    fadeTimer = setTimeout(() => {
      fadeTimer = null;
      swapPhoto(link);
    }, FADE_DELAY);
  }

  lbCaption.textContent = '';
  lbCount.textContent = `${currentPhoto + 1} / ${items.length}`;

  // Highlight the matching thumbnail in the strip and scroll it into view.
  strip.querySelectorAll('li').forEach((li, i) => {
    if (i === currentPhoto) li.setAttribute('aria-current', 'true');
    else li.removeAttribute('aria-current');
  });
  strip.children[currentPhoto]?.scrollIntoView({
    block: 'nearest',
    inline: 'center',
    behavior: reducedMotion.matches ? 'auto' : 'smooth',
  });
}

lbImg.addEventListener('load', () => lbImg.classList.remove('is-fading'));
lbImg.addEventListener('error', () => lbImg.classList.remove('is-fading'));

function buildStrip() {
  strip.replaceChildren(...items.map((link, i) => {
    const li = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.index = i;
    button.setAttribute('aria-label', `Show photo ${i + 1}`);
    const thumb = link.querySelector('img').cloneNode();
    thumb.alt = '';
    thumb.loading = 'lazy';
    button.append(thumb);
    li.append(button);
    return li;
  }));
}

function stopSlideshow() {
  clearInterval(slideshowTimer);
  slideshowTimer = null;
  playButton.textContent = 'Play';
  playButton.setAttribute('aria-pressed', 'false');
}

function startSlideshow() {
  playButton.textContent = 'Pause';
  playButton.setAttribute('aria-pressed', 'true');
  slideshowTimer = setInterval(() => {
    // was: repeat: false, so stop at the last photo instead of looping.
    if (currentPhoto === items.length - 1) return stopSlideshow();
    showPhoto(currentPhoto + 1);
  }, SLIDE_DELAY);
}

// Event delegation: one listener for the whole gallery, not one per photo.
document.querySelectorAll('[data-gallery]').forEach((gallery) => {
  gallery.addEventListener('click', (event) => {
    const link = event.target.closest('a');
    if (!link) return;
    event.preventDefault();
    items = [...gallery.querySelectorAll('a')];
    buildStrip();
    lbImg.removeAttribute('src');
    lbImg.classList.remove('is-fading');
    lightbox.showModal();
    showPhoto(items.indexOf(link));
  });
});

lightbox.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (button?.dataset.step) { stopSlideshow(); showPhoto(currentPhoto + Number(button.dataset.step)); }
  if (button?.dataset.index) { stopSlideshow(); showPhoto(Number(button.dataset.index)); }
  if (button?.hasAttribute('data-play')) slideshowTimer ? stopSlideshow() : startSlideshow();
  if (button?.hasAttribute('data-close') || event.target === lightbox || event.target === lbStage) {
    lightbox.close();
  }
});

// Swipe left or right on the photo to flip through, on touch screens.
// The photo doesn't slide with your finger: it changes with the same
// crossfade as the arrows, which Reduce Motion already turns off.
// CSS sets touch-action: pan-y pinch-zoom on the stage, so the browser
// leaves sideways swipes to us but still allows pinch-zoom.
const SWIPE_MIN = 50;   // px of sideways travel before it counts as a swipe
let swipeStart = null;
let justSwiped = false;

lbStage.addEventListener('pointerdown', (event) => {
  justSwiped = false;
  swipeStart = event.pointerType === 'mouse' ? null : { x: event.clientX, y: event.clientY };
});
lbStage.addEventListener('pointercancel', () => { swipeStart = null; });
lbStage.addEventListener('pointerup', (event) => {
  if (!swipeStart) return;
  const dx = event.clientX - swipeStart.x;
  const dy = event.clientY - swipeStart.y;
  swipeStart = null;
  // Ignore mostly-vertical moves, and panning around a pinch-zoomed photo.
  if (Math.abs(dx) < SWIPE_MIN || Math.abs(dx) < Math.abs(dy) * 1.5) return;
  if (window.visualViewport && window.visualViewport.scale > 1) return;
  justSwiped = true;
  stopSlideshow();
  showPhoto(currentPhoto + (dx < 0 ? 1 : -1));   // swipe left = next photo
});
// A swipe ends with a "click" on the stage, which would close the viewer.
// Swallow that one click (capture phase runs before the handler above).
lightbox.addEventListener('click', (event) => {
  if (justSwiped) {
    justSwiped = false;
    event.stopImmediatePropagation();
  }
}, true);

lightbox.addEventListener('close', () => {
  stopSlideshow();
  clearTimeout(fadeTimer);
  fadeTimer = null;
  lbImg.classList.remove('is-fading');
});

// Arrow keys flip through photos; Esc-to-close is built into <dialog>.
lightbox.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowRight') {
    event.preventDefault();
    stopSlideshow();
    showPhoto(currentPhoto + 1);
  }
  if (event.key === 'ArrowLeft') {
    event.preventDefault();
    stopSlideshow();
    showPhoto(currentPhoto - 1);
  }
});

/* ---------- Demo contact form ---------- */
// The retro site is a showcase, so the form never sends anything.
const demoForm = document.querySelector('.contact-form');
if (demoForm) {
  const note = demoForm.querySelector('.form-note');
  demoForm.addEventListener('submit', (event) => {
    event.preventDefault();      // stop the browser from submitting
    note.hidden = false;         // show the "this is a demo" note
  });
  demoForm.addEventListener('reset', () => { note.hidden = true; });
}

/* =========================================================
   FOR DOHA — SCRIPT
   Organized into small, single-purpose modules:
   1. Ambient floating hearts & sparkles
   2. Envelope -> letter -> typewriter -> reveal scrapbook
   3. Scroll reveal for scrapbook photos
   4. Fullscreen photo viewer with swipe
========================================================= */

document.addEventListener('DOMContentLoaded', () => {
  initAmbientDecor();
  initEnvelope();
  initScrollReveal();
  initPhotoViewer();
});


/* =========================================================
   1. AMBIENT FLOATING HEARTS & SPARKLES
   Spawns tiny hearts/sparkles at random x positions that
   float upward and fade, forever, at a gentle pace.
========================================================= */
function initAmbientDecor(){
  const layer = document.getElementById('ambientLayer');
  const HEART_PATH = 'M12 21s-7.5-4.8-10.2-9.4C.2 8.7 1.4 5 5 4.2c2.1-.5 4 .5 5 2.3 1-1.8 2.9-2.8 5-2.3 3.6.8 4.8 4.5 3.2 7.4C19.5 16.2 12 21 12 21z';
  const SPARKLE_PATH = 'M10 0c.6 4.7 1.3 6.4 6 10-4.7 1.6-5.4 3.3-6 8-.6-4.7-1.3-6.4-6-8 4.7-1.6 5.4-3.3 6-10z';

  function spawn(){
    const isHeart = Math.random() > 0.4;
    const el = document.createElement('span');
    el.className = 'floaty ' + (isHeart ? 'floaty--heart' : 'floaty--sparkle');

    const size = isHeart ? (10 + Math.random() * 10) : (8 + Math.random() * 8);
    const left = Math.random() * 100;
    const duration = 12 + Math.random() * 10;
    const drift = (Math.random() * 60 - 30) + 'px';

    el.style.setProperty('--size', size + 'px');
    el.style.setProperty('--x', left + 'vw');
    el.style.setProperty('--dur', duration + 's');
    el.style.setProperty('--drift', drift);

    el.innerHTML = `<svg viewBox="0 0 ${isHeart ? '24 24' : '20 20'}"><path d="${isHeart ? HEART_PATH : SPARKLE_PATH}"/></svg>`;
    layer.appendChild(el);

    // clean up after the animation finishes so the DOM doesn't grow forever
    setTimeout(() => el.remove(), duration * 1000 + 500);
  }

  // seed a handful immediately, then keep a gentle steady drizzle
  for (let i = 0; i < 8; i++) setTimeout(spawn, i * 500);
  setInterval(spawn, 1400);
}


/* =========================================================
   2. ENVELOPE -> LETTER -> TYPEWRITER -> REVEAL SCRAPBOOK
========================================================= */
function initEnvelope(){
  const envelope = document.getElementById('envelope');
  const landingScreen = document.getElementById('landingScreen');
  const letterScreen = document.getElementById('letterScreen');
  const letterText = document.getElementById('letterText');
  const letterCursor = document.getElementById('letterCursor');
  const introOverlay = document.getElementById('introOverlay');

  const MESSAGE = "Doha, my babyyy, happy birthday to u, chokran 7it u always bring the best energy and the best memories wkha 7na gher online friends (for now hehe), i hope we can meet asap, and so grateful 7it nti my close friend o kolshi like waaaaaa33 s3dat ur irl friends 7sedthom, o aktar haja eomrni andem eliha hia kangolk my secrets and my prblms, u never judged me o dima kat supportini and i feel safe around u...";

  // lock page scroll while the intro is in charge
  document.body.classList.add('lock-scroll');

  let opened = false;
  function openEnvelope(){
    if (opened) return;
    opened = true;

    envelope.classList.add('opened');

    // wait for the flap-opening animation, then swap to the letter screen
    setTimeout(() => {
      landingScreen.classList.add('hidden');
      letterScreen.classList.add('visible');
      // give the paper a moment to unfold before typing starts
      setTimeout(() => typeLetter(MESSAGE), 650);
    }, 700);
  }

  envelope.addEventListener('click', openEnvelope);
  envelope.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openEnvelope();
    }
  });

  function typeLetter(message){
    let i = 0;
    function step(){
      if (i <= message.length) {
        letterText.textContent = message.slice(0, i);
        i++;
        // small natural variance in typing speed
        const delay = 16 + Math.random() * 22;
        setTimeout(step, delay);
      } else {
        letterCursor.classList.add('hide');
        setTimeout(revealScrapbook, 1500);
      }
    }
    step();
  }

  function revealScrapbook(){
    introOverlay.classList.add('exit');
    document.body.classList.remove('lock-scroll');
    setTimeout(() => introOverlay.classList.add('done'), 1200);
  }
}


/* =========================================================
   3. SCROLL REVEAL for scrapbook photos
========================================================= */
function initScrollReveal(){
  const frames = document.querySelectorAll('.frame');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2, rootMargin: '0px 0px -60px 0px' });

  frames.forEach((frame) => observer.observe(frame));
}


/* =========================================================
   4. FULLSCREEN PHOTO VIEWER with swipe + arrows
========================================================= */
function initPhotoViewer(){
  const frames = Array.from(document.querySelectorAll('.frame'));
  const photos = frames.map((frame) => frame.querySelector('.frame-photo').getAttribute('src'));

  const viewer = document.getElementById('viewer');
  const viewerPhoto = document.getElementById('viewerPhoto');
  const viewerBackdrop = document.getElementById('viewerBackdrop');
  const closeBtn = document.getElementById('viewerClose');
  const prevBtn = document.getElementById('viewerPrev');
  const nextBtn = document.getElementById('viewerNext');
  const stage = document.getElementById('viewerStage');

  let currentIndex = 0;

  function openViewer(index){
    currentIndex = index;
    viewerPhoto.src = photos[currentIndex];
    viewer.classList.add('open');
    viewer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lock-scroll');
  }

  function closeViewer(){
    viewer.classList.remove('open');
    viewer.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lock-scroll');
  }

  function showPhoto(index){
    currentIndex = (index + photos.length) % photos.length;
    viewerPhoto.style.opacity = 0;
    viewerPhoto.style.transform = 'scale(.96)';
    setTimeout(() => {
      viewerPhoto.src = photos[currentIndex];
      viewerPhoto.style.opacity = 1;
      viewerPhoto.style.transform = 'scale(1)';
    }, 120);
  }

  frames.forEach((frame, index) => {
    frame.addEventListener('click', () => openViewer(index));
  });

  closeBtn.addEventListener('click', closeViewer);
  viewerBackdrop.addEventListener('click', closeViewer);
  prevBtn.addEventListener('click', () => showPhoto(currentIndex - 1));
  nextBtn.addEventListener('click', () => showPhoto(currentIndex + 1));

  document.addEventListener('keydown', (e) => {
    if (!viewer.classList.contains('open')) return;
    if (e.key === 'Escape') closeViewer();
    if (e.key === 'ArrowLeft') showPhoto(currentIndex - 1);
    if (e.key === 'ArrowRight') showPhoto(currentIndex + 1);
  });

  // swipe support
  let touchStartX = 0;
  let touchDeltaX = 0;

  stage.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
    touchDeltaX = 0;
  }, { passive: true });

  stage.addEventListener('touchmove', (e) => {
    touchDeltaX = e.touches[0].clientX - touchStartX;
  }, { passive: true });

  stage.addEventListener('touchend', () => {
    const SWIPE_THRESHOLD = 50;
    if (touchDeltaX > SWIPE_THRESHOLD) showPhoto(currentIndex - 1);
    else if (touchDeltaX < -SWIPE_THRESHOLD) showPhoto(currentIndex + 1);
  });
}

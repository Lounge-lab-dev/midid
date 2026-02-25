// ─── LOADING SCREEN ───
(function () {
  const loader  = document.getElementById('loader');

  // Only show loader on the very first visit — skip it if already seen this session
  if (sessionStorage.getItem('loaderShown')) {
    loader.style.display = 'none';
    document.dispatchEvent(new Event('loaderDone'));
    return;
  }

  sessionStorage.setItem('loaderShown', '1');

  const counter = loader.querySelector('.loader-counter');
  const line    = loader.querySelector('.loader-line');

  const totalDuration = 2600;
  const start = performance.now();

  function easeInOutExpo(t) {
    if (t === 0) return 0;
    if (t === 1) return 1;
    if (t < 0.5) return Math.pow(2, 20 * t - 10) / 2;
    return (2 - Math.pow(2, -20 * t + 10)) / 2;
  }

  function tick(now) {
    const elapsed = now - start;
    const t = Math.min(elapsed / totalDuration, 1);
    const eased = easeInOutExpo(t);
    const value = Math.round(eased * 100);

    counter.textContent = value;
    line.style.width = value + '%';

    if (t < 1) {
      requestAnimationFrame(tick);
    } else {
      counter.textContent = '100';
      // Smooth fade out
      setTimeout(() => {
        loader.classList.add('hidden');
        document.dispatchEvent(new Event('loaderDone'));
      }, 400);
    }
  }

  setTimeout(() => requestAnimationFrame(tick), 200);
})();

// ─── BOTTOM DRAWER NAV ───
const hamburger   = document.querySelector('.hamburger-block');
const navDrawer   = document.getElementById('navDrawer');
const navCloseBtn = document.getElementById('navCloseBtn');
const drawerItems = document.querySelectorAll('.nav-drawer-item');
const mainScroller = document.querySelector('.main');

let navOpen = false;

function openNav() {
  navOpen = true;
  navDrawer.classList.add('open');
  hamburger.classList.add('is-open');
  document.body.style.overflow = 'hidden';
}

function closeNav() {
  navOpen = false;
  navDrawer.classList.remove('open');
  hamburger.classList.remove('is-open');
  document.body.style.overflow = '';
}

hamburger.addEventListener('click', () => navOpen ? closeNav() : openNav());
navCloseBtn.addEventListener('click', closeNav);

// Close on Escape key
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && navOpen) closeNav();
});

// Click a nav link → scroll to section + close
function getScrollTarget(sectionId) {
  const section = document.getElementById(sectionId);
  if (!section) return 0;
  let offset = 0;
  let el = section;
  while (el && el !== mainScroller) {
    offset += el.offsetTop;
    el = el.offsetParent;
  }
  return offset;
}

drawerItems.forEach(item => {
  const anchor = item.querySelector('.nav-drawer-link');
  if (anchor) {
    anchor.addEventListener('click', (e) => e.preventDefault());
  }

  item.addEventListener('click', () => {
    const sectionId = item.dataset.section;
    closeNav();
    if (sectionId) {
      setTimeout(() => {
        mainScroller.scrollTo({ top: getScrollTarget(sectionId), behavior: 'smooth' });
      }, 600);
    }
  });
});

// Nav active state + scroll to section
const navItems = document.querySelectorAll('.nav-item');

const sectionMap = {
  'MAIN':     '#main',
  'WORKS':    '#works',
  'PROJECTS': '#projects',
};

navItems.forEach(item => {
  item.addEventListener('click', () => {
    navItems.forEach(i => i.classList.remove('active'));
    item.classList.add('active');

    const target = document.querySelector(sectionMap[item.textContent.trim()]);
    if (target) {
      mainScroller.scrollTo({
        top: getScrollTarget(target.id),
        behavior: 'smooth',
      });
    }
  });
});

// Update active nav on scroll
mainScroller.addEventListener('scroll', () => {
  const sections = ['main', 'works', 'projects'];
  let current = 'main';

  sections.forEach(id => {
    const el = document.getElementById(id);
    if (el && mainScroller.scrollTop >= el.offsetTop - 100) {
      current = id;
    }
  });

  navItems.forEach(item => {
    item.classList.toggle('active', item.textContent.trim().toLowerCase() === current);
  });
});

// ─── THEME & LANGUAGE TOGGLE — handled by theme.js (shared across pages) ───
// Language toggle still handled here


// ─── LANGUAGE TOGGLE — synced: sidebar + nav overlay ───
const langBtn    = document.querySelector('.footer-btn.lang');
const navLangBtn = document.getElementById('navLangToggle');
let isArabic = false;

function applyLang(arabic) {
  isArabic = arabic;
  const label = isArabic ? 'EN' : 'AR';

  // Sidebar
  langBtn.style.opacity = '0';
  langBtn.style.transform = 'scale(0.7)';
  setTimeout(() => {
    langBtn.textContent = label;
    langBtn.style.opacity = '1';
    langBtn.style.transform = 'scale(1)';
  }, 180);

  // Overlay
  navLangBtn.style.opacity = '0';
  navLangBtn.style.transform = 'scale(0.7)';
  setTimeout(() => {
    navLangBtn.textContent = label;
    navLangBtn.style.opacity = '1';
    navLangBtn.style.transform = 'scale(1)';
  }, 180);
}

langBtn.addEventListener('click', () => applyLang(!isArabic));
navLangBtn.addEventListener('click', () => applyLang(!isArabic));

// ─── ARROW BUTTON — scrolls to works section ───
const arrowBtn = document.querySelector('.arrow-btn');
if (arrowBtn) {
  arrowBtn.addEventListener('click', () => {
    mainScroller.scrollTo({ top: getScrollTarget('works'), behavior: 'smooth' });
  });
}
// Sidebar shrink on scroll (desktop only)
const sidebar = document.querySelector('.sidebar');

mainScroller.addEventListener('scroll', () => {
  if (window.innerWidth <= 600) return;
  if (mainScroller.scrollTop > 40) {
    sidebar.classList.add('shrunk');
  } else {
    sidebar.classList.remove('shrunk');
  }
});

// ─── Work item video: B&W still → play + color on hover ───
document.querySelectorAll('.work-img-wrap').forEach(wrap => {
  const video = wrap.querySelector('.work-video');
  if (!video) return;
  // Seek to first frame so B&W still is visible before any interaction
  video.addEventListener('loadedmetadata', () => { video.currentTime = 0; });
  wrap.addEventListener('mouseenter', () => video.play());
  wrap.addEventListener('mouseleave', () => { video.pause(); });
});

// ─── GSAP Brand Text — Per-Letter Stagger ───
document.addEventListener('loaderDone', () => {
  // Split each brand element into individual letter spans
  document.querySelectorAll('.brand-line-wrap > *').forEach(el => {
    const text = el.textContent;
    el.innerHTML = [...text].map(ch =>
      `<span class="brand-letter" style="display:inline-block; overflow:hidden; vertical-align:bottom; line-height:inherit;">`
      + `<span class="brand-letter-inner" style="display:inline-block;">${ch === ' ' ? '&nbsp;' : ch}</span>`
      + `</span>`
    ).join('');
  });

  const letters = document.querySelectorAll('.brand-letter-inner');

  // Start each letter translated down, hidden behind the clip
  gsap.set(letters, { yPercent: 115, opacity: 0 });

  gsap.to(letters, {
    yPercent: 0,
    opacity: 1,
    duration: 0.75,
    ease: 'power4.out',
    stagger: {
      each: 0.042,
      from: 'start',
    },
    delay: 0.3,
  });
});

// ─── GSAP Sidebar Entrance Animation ───
document.addEventListener('loaderDone', () => {
  const tl = gsap.timeline({ delay: 0.1 });

  // 1. Sidebar slides in from left
  gsap.set('.sidebar', { xPercent: -100, opacity: 0 });
  tl.to('.sidebar', {
    xPercent: 0,
    opacity: 1,
    duration: 0.8,
    ease: 'power4.out',
  });

  // 2. Logo fades + scales up
  gsap.set('.logo-block img', { opacity: 0, scale: 0.7 });
  tl.to('.logo-block img', {
    opacity: 1,
    scale: 1,
    duration: 0.5,
    ease: 'back.out(1.7)',
  }, '-=0.3');

  // 3. Nav items clip wipe up, staggered
  gsap.set('.nav-item', { yPercent: 110, opacity: 0 });
  tl.to('.nav-item', {
    yPercent: 0,
    opacity: 1,
    duration: 0.6,
    ease: 'power3.out',
    stagger: 0.1,
  }, '-=0.2');

  // 4. Hamburger lines wipe in
  gsap.set('.hamburger-block span', { scaleX: 0, transformOrigin: 'left center' });
  tl.to('.hamburger-block span', {
    scaleX: 1,
    duration: 0.4,
    ease: 'power2.out',
    stagger: 0.08,
  }, '-=0.3');

  // 5. Footer buttons pop in
  gsap.set('.footer-btn', { opacity: 0, scale: 0.5 });
  tl.to('.footer-btn', {
    opacity: 1,
    scale: 1,
    duration: 0.4,
    ease: 'back.out(2)',
    stagger: 0.1,
  }, '-=0.2');

  // 6. Arrow button slides up
  gsap.set('.arrow-btn', { opacity: 0, y: 20 });
  tl.to('.arrow-btn', {
    opacity: 1,
    y: 0,
    duration: 0.5,
    ease: 'power3.out',
  }, '-=0.3');
});

// ─── GSAP Tagline + Scroll Indicator ───
document.addEventListener('loaderDone', () => {
  // Tagline words clip wipe up, staggered after brand text
  gsap.set('.tagline-word', { yPercent: 120 });
  gsap.to('.tagline-word', {
    yPercent: 0,
    duration: 0.7,
    ease: 'power3.out',
    stagger: 0.1,
    delay: 0.9,
  });


  gsap.to('.scroll-indicator', {
    opacity: 1,
    x: 0,
    duration: 0.6,
    ease: 'power2.out',
    delay: 1.4,
  });
});

// ─── GSAP Works Section Animations ───
gsap.registerPlugin(ScrollTrigger);

// Works title clip wipe
gsap.set('.works-title', { yPercent: 110 });
gsap.to('.works-title', {
  yPercent: 0,
  duration: 1,
  ease: 'power4.out',
  scrollTrigger: {
    trigger: '.works-section',
    scroller: '.main',
    start: 'top 80%',
  }
});

// Eyebrow + desc fade in
gsap.set(['.works-eyebrow', '.works-desc', '.works-all-link'], { opacity: 0, y: 16 });
gsap.to(['.works-eyebrow', '.works-desc', '.works-all-link'], {
  opacity: 1,
  y: 0,
  duration: 0.7,
  ease: 'power3.out',
  stagger: 0.12,
  scrollTrigger: {
    trigger: '.works-section',
    scroller: '.main',
    start: 'top 75%',
  }
});

// Work items slide up staggered
gsap.set('.work-item', { opacity: 0, y: 60 });
gsap.to('.work-item', {
  opacity: 1,
  y: 0,
  duration: 0.8,
  ease: 'power3.out',
  stagger: 0.15,
  scrollTrigger: {
    trigger: '.works-grid',
    scroller: '.main',
    start: 'top 85%',
  }
});

// ─── GSAP Projects Section Animations ───
gsap.set('.project-row', { opacity: 0, x: -30 });
gsap.to('.project-row', {
  opacity: 1,
  x: 0,
  duration: 0.6,
  ease: 'power3.out',
  stagger: 0.08,
  scrollTrigger: {
    trigger: '.projects-list',
    scroller: '.main',
    start: 'top 85%',
  }
});

gsap.set('.projects-header .works-title', { yPercent: 110 });
gsap.to('.projects-header .works-title', {
  yPercent: 0,
  duration: 1,
  ease: 'power4.out',
  scrollTrigger: {
    trigger: '.projects-section',
    scroller: '.main',
    start: 'top 80%',
  }
});
// ─── GSAP Testimonials Animations ───
gsap.set('.testi-row', { opacity: 0, y: 40 });
gsap.to('.testi-row', {
  opacity: 1,
  y: 0,
  duration: 0.7,
  ease: 'power3.out',
  stagger: 0.12,
  scrollTrigger: {
    trigger: '.testimonials-list',
    scroller: '.main',
    start: 'top 85%',
  }
});

gsap.set('.testimonials-header .works-title', { yPercent: 110 });
gsap.to('.testimonials-header .works-title', {
  yPercent: 0,
  duration: 1,
  ease: 'power4.out',
  scrollTrigger: {
    trigger: '.testimonials-section',
    scroller: '.main',
    start: 'top 80%',
  }
});

// ─── GSAP Contact Animations ───
gsap.set('.contact-title', { yPercent: 110 });
gsap.to('.contact-title', {
  yPercent: 0,
  duration: 1,
  ease: 'power4.out',
  scrollTrigger: {
    trigger: '.contact-section',
    scroller: '.main',
    start: 'top 80%',
  }
});

gsap.set(['.contact-desc', '.contact-email', '.contact-social-link', '.contact-cta'], { opacity: 0, y: 20 });
gsap.to(['.contact-desc', '.contact-email', '.contact-social-link', '.contact-cta'], {
  opacity: 1,
  y: 0,
  duration: 0.6,
  ease: 'power3.out',
  stagger: 0.08,
  scrollTrigger: {
    trigger: '.contact-inner',
    scroller: '.main',
    start: 'top 80%',
  }
});

// ─── Projects: cursor-following image ───
(function () {
  const cursorImg  = document.getElementById('projectCursorImg');
  const inner      = cursorImg.querySelector('.project-cursor-img-inner');
  const rows       = document.querySelectorAll('.project-row');

  let mouseX = 0, mouseY = 0;      // raw mouse (viewport coords)
  let curX = 0,   curY = 0;        // lerped position
  let active = false;
  let currentRow = null;
  let rafId = null;

  // Lerp factor — lower = more lag/smoothness
  const LERP = 0.1;

  function lerp(a, b, t) { return a + (b - a) * t; }

  function loop() {
    curX = lerp(curX, mouseX, LERP);
    curY = lerp(curY, mouseY, LERP);
    cursorImg.style.left = curX + 'px';
    cursorImg.style.top  = curY + 'px';
    rafId = requestAnimationFrame(loop);
  }

  // Track mouse globally in viewport coords
  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  function showImg(row) {
    const color = row.dataset.color || '#1a2a1a';
    const img   = row.dataset.img;

    if (row !== currentRow) {
      // Wipe transition between rows
      inner.classList.remove('switching');
      void inner.offsetWidth; // reflow
      inner.classList.add('switching');

      inner.addEventListener('animationend', () => {
        inner.classList.remove('switching');
      }, { once: true });

      // Set new bg halfway through the wipe
      setTimeout(() => {
        inner.style.backgroundColor = color;
        inner.style.backgroundImage = img ? `url(${img})` : 'none';
      }, 175);

      currentRow = row;
    }

    cursorImg.classList.add('visible');

    if (!active) {
      active = true;
      // Snap position to mouse immediately before starting lerp
      curX = mouseX;
      curY = mouseY;
      loop();
    }
  }

  function hideImg() {
    cursorImg.classList.remove('visible');
    active = false;
    currentRow = null;
    cancelAnimationFrame(rafId);
  }

  rows.forEach(row => {
    row.addEventListener('mouseenter', () => showImg(row));
    row.addEventListener('mouseleave', hideImg);
  });
})();
// ─── DOT + RING CURSOR ───
(function () {
  const dot  = document.getElementById('curDot');
  const ring = document.getElementById('curRing');
  const body = document.body;

  let mX = 0, mY = 0;
  let rX = 0, rY = 0;
  const LERP = 0.11;

  document.addEventListener('mousemove', (e) => {
    mX = e.clientX;
    mY = e.clientY;
    dot.style.left = mX + 'px';
    dot.style.top  = mY + 'px';
  });

  (function loop() {
    rX += (mX - rX) * LERP;
    rY += (mY - rY) * LERP;
    ring.style.left = rX + 'px';
    ring.style.top  = rY + 'px';
    requestAnimationFrame(loop);
  })();

  // Hover state
  document.querySelectorAll('a, button, .nav-item, .hamburger-block, .work-item, .footer-btn, .arrow-btn, .works-all-link, .nav-drawer-item').forEach(el => {
    el.addEventListener('mouseenter', () => body.classList.add('cur-hover'));
    el.addEventListener('mouseleave', () => body.classList.remove('cur-hover'));
  });

  // Project rows
  document.querySelectorAll('.project-row').forEach(row => {
    row.addEventListener('mouseenter', () => {
      body.classList.remove('cur-hover');
      body.classList.add('cur-project');
    });
    row.addEventListener('mouseleave', () => body.classList.remove('cur-project'));
  });

  // Hide over loader
  const loader = document.getElementById('loader');
  if (loader) {
    loader.addEventListener('mouseenter', () => { dot.style.opacity = '0'; ring.style.opacity = '0'; });
    loader.addEventListener('mouseleave', () => { dot.style.opacity = '1'; ring.style.opacity = '1'; });
  }

  // Appear on first move
  document.addEventListener('mousemove', () => {
    dot.style.opacity  = '1';
    ring.style.opacity = '1';
  }, { once: true });
})();
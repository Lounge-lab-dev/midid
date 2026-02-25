// ─── BAR BLOCKS PAGE TRANSITION ───
// Intercepts all page navigation, plays block bars in/out.

(function () {

  const BAR_COUNT  = 5;
  const DURATION   = 380;   // ms per bar animation
  const STAGGER    = 55;    // ms between bars
  const HOLD       = 80;    // ms to hold all bars before navigating / releasing
  const COLOR      = '#0a0a0a';
  const ACCENT     = '#7a9270';

  // ── Inject overlay HTML + CSS once ──
  const style = document.createElement('style');
  style.textContent = `
    #pt-wrap {
      position: fixed;
      inset: 0;
      z-index: 9999;
      pointer-events: none;
      display: flex;
      flex-direction: row;
    }
    .pt-bar {
      flex: 1;
      background: ${COLOR};
      border-left: 1px solid ${ACCENT};
      border-right: 1px solid ${ACCENT};
      transform: scaleY(0);
      will-change: transform;
    }
    .pt-bar:nth-child(odd)  { transform-origin: top;    }
    .pt-bar:nth-child(even) { transform-origin: bottom; }
    .pt-bar.in  { transition: transform var(--pt-dur, ${DURATION}ms) cubic-bezier(0.77,0,0.18,1); transform: scaleY(1); }
    .pt-bar.out {
      transform: scaleY(1);
      transition: transform var(--pt-dur, ${DURATION}ms) cubic-bezier(0.77,0,0.18,1);
    }
    .pt-bar.out.go { transform: scaleY(0); }
    /* Flip origins for exit */
    .pt-bar.out:nth-child(odd)  { transform-origin: bottom; }
    .pt-bar.out:nth-child(even) { transform-origin: top; }
  `;
  document.head.appendChild(style);

  const wrap = document.createElement('div');
  wrap.id = 'pt-wrap';
  for (let i = 0; i < BAR_COUNT; i++) {
    const bar = document.createElement('div');
    bar.className = 'pt-bar';
    wrap.appendChild(bar);
  }
  document.body.appendChild(wrap);

  const bars = wrap.querySelectorAll('.pt-bar');
  const totalIn  = DURATION + STAGGER * (BAR_COUNT - 1) + HOLD;
  const totalOut = DURATION + STAGGER * (BAR_COUNT - 1) + HOLD;

  // ── ENTER animation (bars already in, sweep out on arrival) ──
  function playEnter() {
    bars.forEach(b => {
      b.classList.add('out');
      b.classList.remove('in', 'go');
    });
    wrap.style.pointerEvents = 'all';

    // Stagger removal
    requestAnimationFrame(() => {
      bars.forEach((b, i) => {
        setTimeout(() => {
          b.classList.add('go');
        }, i * STAGGER);
      });
    });

    setTimeout(() => {
      bars.forEach(b => b.classList.remove('out', 'go', 'in'));
      wrap.style.pointerEvents = 'none';
    }, totalOut);
  }

  // ── EXIT animation (bars sweep in, then navigate) ──
  function playExit(callback) {
    bars.forEach(b => b.classList.remove('out', 'go', 'in'));
    wrap.style.pointerEvents = 'all';

    requestAnimationFrame(() => {
      bars.forEach((b, i) => {
        setTimeout(() => {
          b.classList.add('in');
        }, i * STAGGER);
      });
    });

    setTimeout(callback, totalIn);
  }

  // ── Navigate with transition ──
  window.goTo = function (url) {
    if (!url || url === '#' || url === 'javascript:void(0)') return;
    playExit(() => { window.location.href = url; });
  };

  // ── Intercept <a> tags ──
  document.addEventListener('click', function (e) {
    const a = e.target.closest('a');
    if (!a) return;

    const href = a.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('mailto') || href.startsWith('http') || a.target === '_blank') return;

    e.preventDefault();
    window.goTo(href);
  }, true);

  // ── Run enter on page load ──
  // Check if we just navigated in (sessionStorage flag)
  if (sessionStorage.getItem('pt-navigating')) {
    sessionStorage.removeItem('pt-navigating');
    // Pre-set bars as covering
    bars.forEach(b => {
      b.classList.add('out');
    });
    // Small delay so browser has painted the page
    setTimeout(playEnter, 60);
  }

  // Set flag before navigating away
  const _goTo = window.goTo;
  window.goTo = function (url) {
    sessionStorage.setItem('pt-navigating', '1');
    _goTo(url);
  };

  // Also patch window.location.href setter for onclick="window.location.href='...'"
  // We do this by replacing onclick handlers after DOM is ready
  document.addEventListener('DOMContentLoaded', () => {
    // Patch inline onclick buttons that do window.location.href navigation
    document.querySelectorAll('[onclick]').forEach(el => {
      const handler = el.getAttribute('onclick');
      if (!handler) return;

      // Match: window.location.href='url'
      const match = handler.match(/window\.location\.href\s*=\s*['"]([^'"]+)['"]/);
      if (match) {
        const url = match[1];
        el.removeAttribute('onclick');
        el.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          window.goTo(url);
        });
      }
    });

    // Also patch project rows that have onclick with window.location.href
    document.querySelectorAll('.project-row[onclick]').forEach(row => {
      const handler = row.getAttribute('onclick');
      const match = handler && handler.match(/window\.location\.href\s*=\s*['"]([^'"]+)['"]/);
      if (match) {
        const url = match[1];
        row.removeAttribute('onclick');
        row.style.cursor = 'pointer';
        row.addEventListener('click', (e) => {
          // Don't trigger if clicking the arrow link inside (it handles its own nav)
          if (e.target.closest('a')) return;
          window.goTo(url);
        });
      }
    });
  });

})();
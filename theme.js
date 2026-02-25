// ─── THEME PERSISTENCE ───
// Runs on every page. Reads/writes localStorage so theme survives navigation.

(function () {
  const STORAGE_KEY = 'midadak-theme';

  // ── 1. Apply saved theme IMMEDIATELY (before paint) to avoid flash ──
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === 'light') {
    document.documentElement.classList.add('theme-light-pending');
    // Move to body as soon as DOM is ready
    document.addEventListener('DOMContentLoaded', () => {
      document.body.classList.add('light-mode');
      document.documentElement.classList.remove('theme-light-pending');
    });
  }

  // ── 2. Wire up ALL theme toggle buttons on this page ──
  function syncIcons(isLight) {
    document.querySelectorAll('.theme-icon, .nav-theme-icon').forEach(icon => {
      icon.style.opacity = '0';
      icon.style.transform = 'scale(0.5)';
      setTimeout(() => {
        icon.className = icon.className
          .replace(/fa-(sun|moon)/, isLight ? 'fa-moon' : 'fa-sun');
        icon.style.opacity = '1';
        icon.style.transform = 'scale(1)';
      }, 160);
    });
  }

  function applyTheme(isLight) {
    document.body.classList.toggle('light-mode', isLight);
    localStorage.setItem(STORAGE_KEY, isLight ? 'light' : 'dark');
    syncIcons(isLight);
  }

  document.addEventListener('DOMContentLoaded', () => {
    const isLight = document.body.classList.contains('light-mode');

    // Set correct initial icon state
    document.querySelectorAll('.theme-icon, .nav-theme-icon').forEach(icon => {
      icon.className = icon.className
        .replace(/fa-(sun|moon)/, isLight ? 'fa-moon' : 'fa-sun');
    });

    // Attach click handlers to every theme button on the page
    const themeButtons = document.querySelectorAll(
      '#themeBtn, .theme-pill-btn, .footer-btn.light, #navThemeToggle'
    );

    themeButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const nowLight = !document.body.classList.contains('light-mode');
        applyTheme(nowLight);
      });
    });
  });
})();
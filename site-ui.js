(() => {
  const root = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');
  const themeColor = document.querySelector('meta[name="theme-color"]');

  const isDarkMode = () => root.dataset.theme === 'dark';

  const updateThemeButton = () => {
    if (!themeToggle) return;
    const darkMode = isDarkMode();
    themeToggle.setAttribute('aria-pressed', String(darkMode));
    themeToggle.querySelector('.site-tool-icon').innerHTML = darkMode
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"></path></svg>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 15.4A8.5 8.5 0 0 1 8.6 3.8 8.5 8.5 0 1 0 20.2 15.4Z"></path></svg>';
    themeToggle.querySelector('.site-tool-label').textContent = darkMode ? 'Mode clair' : 'Mode sombre';
  };

  const setTheme = (darkMode) => {
    root.dataset.theme = darkMode ? 'dark' : 'light';
    try {
      localStorage.setItem('smartjuice_theme', darkMode ? 'dark' : 'light');
    } catch (error) {
      console.error('Impossible d’enregistrer la préférence de thème :', error);
    }
    if (themeColor) themeColor.content = darkMode ? '#17141C' : '#FF7A00';
    updateThemeButton();
  };

  updateThemeButton();
  themeToggle?.addEventListener('click', () => setTheme(!isDarkMode()));

  const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || isLocalhost)) {
    navigator.serviceWorker.register('./service-worker.js')
      .catch((error) => console.error('Impossible d’enregistrer le service worker :', error));
  }
})();

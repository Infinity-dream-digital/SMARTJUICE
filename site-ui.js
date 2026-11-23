(() => {
  const root = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const installButton = document.getElementById('installAppBtn');
  const installStatus = document.getElementById('installAppStatus');
  let deferredInstallPrompt = null;

  const isDarkMode = () => root.dataset.theme === 'dark';

  const updateThemeButton = () => {
    if (!themeToggle) return;
    const darkMode = isDarkMode();
    themeToggle.setAttribute('aria-pressed', String(darkMode));
    themeToggle.querySelector('.site-tool-icon').textContent = darkMode ? '☀️' : '🌙';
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

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    if (installStatus) installStatus.textContent = 'SmartJuice est installé sur ton téléphone.';
  });

  installButton?.addEventListener('click', async () => {
    if (window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true) {
      installStatus.textContent = 'SmartJuice est déjà installé sur cet appareil.';
      return;
    }

    if (!deferredInstallPrompt) {
      const isAppleMobile = /iPhone|iPad|iPod/i.test(navigator.userAgent);
      installStatus.textContent = isAppleMobile
        ? 'Dans Safari, appuie sur Partager puis « Sur l’écran d’accueil ».'
        : 'Publie d’abord le site en HTTPS, puis utilise « Installer l’application » dans le menu de ton navigateur.';
      return;
    }

    const prompt = deferredInstallPrompt;
    deferredInstallPrompt = null;
    await prompt.prompt();
    const choice = await prompt.userChoice;
    installStatus.textContent = choice.outcome === 'accepted'
      ? 'Installation lancée. SmartJuice va apparaître sur ton écran d’accueil.'
      : 'Installation annulée. Tu peux réessayer quand tu veux.';
  });

  const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || isLocalhost)) {
    navigator.serviceWorker.register('./service-worker.js')
      .catch((error) => console.error('Impossible d’enregistrer le service worker :', error));
  }
})();

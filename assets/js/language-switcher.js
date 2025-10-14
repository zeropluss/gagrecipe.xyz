(function () {
  const languages = [
    { code: 'en', label: 'English', flag: '🇺🇸' },
    { code: 'de', label: 'Deutsch', flag: '🇩🇪' },
    { code: 'fr', label: 'Français', flag: '🇫🇷' },
    { code: 'it', label: 'Italiano', flag: '🇮🇹' },
    { code: 'es', label: 'Español', flag: '🇪🇸' }
  ];

  function getFileInfo() {
    let pathname = window.location.pathname || '/index.html';
    if (pathname.endsWith('/')) {
      pathname += 'index.html';
    }

    const segments = pathname.split('/');
    const fileName = segments.pop() || 'index.html';
    const directory = segments.filter(Boolean).join('/');

    const dotIndex = fileName.lastIndexOf('.');
    const base = dotIndex !== -1 ? fileName.slice(0, dotIndex) : fileName;
    const extension = dotIndex !== -1 ? fileName.slice(dotIndex) : '.html';

    const match = base.match(/-(de|fr|it|es)$/);
    const language = match ? match[1] : 'en';
    const baseName = match ? base.slice(0, -4) : base;

    return {
      directory: directory ? `/${directory}` : '',
      baseName,
      extension,
      language
    };
  }

  function buildPath(directory, baseName, extension, language) {
    const suffix = language === 'en' ? '' : `-${language}`;
    const fileName = `${baseName}${suffix}${extension}`;
    const normalizedDirectory = !directory || directory === '/' ? '' : directory;
    const path = `${normalizedDirectory}/${fileName}`.replace(/\/+/g, '/');
    return path.startsWith('/') ? path : `/${path}`;
  }

  function applyLanguage(language) {
    const { directory, baseName, extension } = getFileInfo();
    const targetPath = buildPath(directory, baseName, extension, language);
    if (window.location.pathname !== targetPath) {
      window.location.href = targetPath;
    }
  }

  function injectAlternateLinks() {
    const { directory, baseName, extension } = getFileInfo();
    const head = document.head;
    if (!head) return;

    const existing = head.querySelectorAll('link[rel="alternate"][hreflang]');
    existing.forEach((link) => link.remove());

    languages.forEach(({ code }) => {
      const href = buildPath(directory, baseName, extension, code);
      const link = document.createElement('link');
      link.setAttribute('rel', 'alternate');
      link.setAttribute('hreflang', code === 'en' ? 'en' : code);
      const origin = window.location.origin && window.location.origin !== 'null' ? window.location.origin : '';
      link.setAttribute('href', `${origin}${href}`);
      head.appendChild(link);
    });

    const xDefault = document.createElement('link');
    xDefault.setAttribute('rel', 'alternate');
    xDefault.setAttribute('hreflang', 'x-default');
    const defaultHref = buildPath(directory, baseName, extension, 'en');
    const origin = window.location.origin && window.location.origin !== 'null' ? window.location.origin : '';
    xDefault.setAttribute('href', `${origin}${defaultHref}`);
    head.appendChild(xDefault);
  }

  function renderLanguageSwitchers() {
    const { language: currentLanguage } = getFileInfo();
    const switchers = document.querySelectorAll('[data-language-switcher]');

    switchers.forEach((switcher) => {
      if (switcher.dataset.initialized === 'true') {
        return;
      }

      const select = document.createElement('select');
      select.className = 'bg-gray-900/80 border border-purple-500/40 text-xs md:text-sm text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500/60';
      select.setAttribute('aria-label', 'Language selector');

      languages.forEach(({ code, label, flag }) => {
        const option = document.createElement('option');
        option.value = code;
        option.textContent = `${flag} ${label}`;
        if (code === currentLanguage) {
          option.selected = true;
        }
        select.appendChild(option);
      });

      select.addEventListener('change', (event) => {
        applyLanguage(event.target.value);
      });

      switcher.appendChild(select);
      switcher.dataset.initialized = 'true';
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    renderLanguageSwitchers();
    injectAlternateLinks();
  });
})();

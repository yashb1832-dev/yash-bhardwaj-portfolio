(() => {
  const INSTALL_DISMISSED_KEY = 'yb_pwa_install_dismissed';
  const scriptEl = document.currentScript;
  const ROOT_URL = scriptEl?.src ? new URL('./', scriptEl.src).href : new URL('./', window.location.href).href;

  const TOAST_DEFS = {
    offline: {
      title: "You're currently offline",
      message: 'No worries! You can still explore my portfolio and projects. ✨',
      icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="1" y1="1" x2="23" y2="23"/><path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55"/><path d="M5 12.55a10.94 10.94 0 0 1 5.17-2.39"/><path d="M10.71 5.05A16 16 0 0 1 22.58 9"/><path d="M1.42 9a15.91 15.91 0 0 1 4.7-2.88"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/></svg>',
    },
    chatbot: {
      title: 'Internet Connection Required',
      message: 'Reconnect to the internet to chat with my AI companion. 🤖',
      icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="7" width="16" height="11" rx="4"/><line x1="12" y1="3" x2="12" y2="7"/><circle cx="9.5" cy="12.5" r="1"/><circle cx="14.5" cy="12.5" r="1"/></svg>',
    },
    map: {
      title: 'Live Map Unavailable',
      message: 'Please connect to the internet to explore the live map. 📍',
      icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
    },
    contact: {
      title: "You're Offline",
      message: 'Please reconnect to the internet to send your message.',
      icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>',
    },
    online: {
      title: "You're Back Online! 🎉",
      message: 'All online features are available again.',
      icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/></svg>',
    },
  };

  let onlineState = typeof navigator !== 'undefined' ? navigator.onLine !== false : true;
  let wasOffline = !onlineState;
  const activeToasts = new Map();
  let toastStackEl = null;
  let mapIframe = null;
  let mapOfflineEl = null;
  let mapSrc = '';
  let deferredInstallPrompt = null;
  let installPillEl = null;

  function ensureToastStack() {
    if (toastStackEl) return toastStackEl;
    toastStackEl = document.createElement('div');
    toastStackEl.className = 'yb-toast-stack';
    toastStackEl.setAttribute('aria-live', 'polite');
    toastStackEl.setAttribute('aria-atomic', 'false');
    document.body.appendChild(toastStackEl);
    return toastStackEl;
  }

  function removeToast(key, el) {
    const entry = activeToasts.get(key);
    if (!entry) return;
    clearTimeout(entry.timer);
    activeToasts.delete(key);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.remove();
      return;
    }
    el.classList.add('is-leaving');
    setTimeout(() => el.remove(), 200);
  }

  function showToast(key) {
    const def = TOAST_DEFS[key];
    if (!def || !document.body) return;

    const existing = activeToasts.get(key);
    if (existing) {
      clearTimeout(existing.timer);
      existing.el.classList.remove('is-pulsing');
      void existing.el.offsetWidth;
      existing.el.classList.add('is-pulsing');
      existing.timer = setTimeout(() => removeToast(key, existing.el), 5000);
      return;
    }

    const stack = ensureToastStack();
    const toast = document.createElement('div');
    toast.className = 'yb-toast';
    toast.setAttribute('role', 'status');
    toast.innerHTML = `
      <div class="yb-toast-icon">${def.icon}</div>
      <div class="yb-toast-copy">
        <p class="yb-toast-title"></p>
        <p class="yb-toast-message"></p>
      </div>
      <button class="yb-toast-close" type="button" aria-label="Dismiss notification">×</button>
    `;
    toast.querySelector('.yb-toast-title').textContent = def.title;
    toast.querySelector('.yb-toast-message').textContent = def.message;
    toast.querySelector('.yb-toast-close').addEventListener('click', () => removeToast(key, toast));

    stack.appendChild(toast);
    const timer = setTimeout(() => removeToast(key, toast), 5000);
    activeToasts.set(key, { el: toast, timer });
  }

  function syncMapState(isOnline) {
    if (!mapIframe || !mapOfflineEl) return;
    if (isOnline) {
      mapOfflineEl.hidden = true;
      mapIframe.hidden = false;
      if (mapSrc && mapIframe.dataset.needsReload === '1') {
        mapIframe.src = mapSrc;
        delete mapIframe.dataset.needsReload;
      }
    } else {
      mapIframe.dataset.needsReload = '1';
      mapIframe.hidden = true;
      mapOfflineEl.hidden = false;
    }
  }

  function setOnlineState(nextOnline, { notify = true } = {}) {
    const prev = onlineState;
    onlineState = Boolean(nextOnline);

    if (!onlineState) {
      wasOffline = true;
      syncMapState(false);
      if (notify && prev !== false) {
        showToast('offline');
      }
    } else {
      syncMapState(true);
      if (notify && wasOffline && prev === false) {
        wasOffline = false;
        showToast('online');
      }
    }
  }

  async function probeConnectivity() {
    if (window.location.protocol === 'file:') {
      return navigator.onLine !== false;
    }
    if (navigator.onLine === false) {
      setOnlineState(false, { notify: false });
      return false;
    }
    try {
      const probeUrl = `${ROOT_URL}manifest.webmanifest?_netcheck=${Date.now()}`;
      const res = await fetch(probeUrl, {
        method: 'HEAD',
        cache: 'no-store',
        signal: AbortSignal.timeout(4000),
      });
      const ok = res.ok;
      setOnlineState(ok, { notify: false });
      return ok;
    } catch {
      setOnlineState(false, { notify: false });
      return false;
    }
  }

  async function reportNetworkFailure(featureKey) {
    const stillOnline = await probeConnectivity();
    if (!stillOnline) {
      showToast(featureKey || 'offline');
      return false;
    }
    return true;
  }

  function initOfflineMapPlaceholder() {
    const iframe = document.querySelector('iframe.contact-map');
    if (!iframe || iframe.closest('.contact-map-wrap')) return;

    mapIframe = iframe;
    mapSrc = iframe.getAttribute('src') || '';

    const wrap = document.createElement('div');
    wrap.className = 'contact-map-wrap';
    iframe.parentNode.insertBefore(wrap, iframe);
    wrap.appendChild(iframe);

    const placeholder = document.createElement('div');
    placeholder.className = 'contact-map-offline';
    placeholder.setAttribute('role', 'button');
    placeholder.setAttribute('tabindex', '0');
    placeholder.setAttribute('aria-label', 'Live map unavailable offline');
    placeholder.hidden = onlineState;
    placeholder.innerHTML = `
      <div class="contact-map-pin" aria-hidden="true">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
        </svg>
      </div>
      <h3>Live Map Unavailable Offline</h3>
      <p>SachTech Solution Pvt. Ltd., C-86, Phase 7, Industrial Area, Sector 74, Sahibzada Ajit Singh Nagar, Punjab 160055</p>
      <span class="contact-map-status">Offline · Connect to explore live map</span>
    `;

    const handlePlaceholderInteract = async () => {
      const ok = await probeConnectivity();
      if (ok) {
        setOnlineState(true, { notify: true });
      } else {
        showToast('map');
      }
    };

    placeholder.addEventListener('click', handlePlaceholderInteract);
    placeholder.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        handlePlaceholderInteract();
      }
    });

    wrap.appendChild(placeholder);
    mapOfflineEl = placeholder;
    syncMapState(onlineState);
  }

  function initInstallPrompt() {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    if (isStandalone) return;

    try {
      if (localStorage.getItem(INSTALL_DISMISSED_KEY) === '1') return;
    } catch {
      // Ignore storage errors.
    }

    const pill = document.createElement('div');
    pill.className = 'pwa-install-pill';
    pill.hidden = true;
    pill.innerHTML = `
      <button class="pwa-install-trigger" type="button">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
        </svg>
        <span>Install App</span>
      </button>
      <button class="pwa-install-dismiss" type="button" aria-label="Dismiss install prompt">×</button>
    `;

    pill.querySelector('.pwa-install-trigger').addEventListener('click', async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      const choice = await deferredInstallPrompt.userChoice.catch(() => null);
      deferredInstallPrompt = null;
      pill.hidden = true;
      if (choice?.outcome === 'dismissed') {
        try {
          localStorage.setItem(INSTALL_DISMISSED_KEY, '1');
        } catch {
          // Ignore storage errors.
        }
      }
    });

    pill.querySelector('.pwa-install-dismiss').addEventListener('click', () => {
      pill.hidden = true;
      try {
        localStorage.setItem(INSTALL_DISMISSED_KEY, '1');
      } catch {
        // Ignore storage errors.
      }
    });

    document.body.appendChild(pill);
    installPillEl = pill;
  }

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    if (installPillEl) {
      try {
        if (localStorage.getItem(INSTALL_DISMISSED_KEY) !== '1') {
          installPillEl.hidden = false;
        }
      } catch {
        installPillEl.hidden = false;
      }
    }
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    if (installPillEl) installPillEl.hidden = true;
  });

  window.addEventListener('offline', () => {
    setOnlineState(false, { notify: true });
  });

  window.addEventListener('online', async () => {
    const ok = await probeConnectivity();
    if (ok) {
      setOnlineState(true, { notify: true });
    }
  });

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    if (window.location.protocol !== 'https:' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
      return;
    }

    const swUrl = `${ROOT_URL}sw.js`;
    navigator.serviceWorker
      .register(swUrl, { scope: ROOT_URL })
      .then((registration) => {
        registration.addEventListener('updatefound', () => {
          const worker = registration.installing;
          if (!worker) return;
          worker.addEventListener('statechange', () => {
            if (worker.state === 'installed' && navigator.serviceWorker.controller) {
              worker.postMessage({ type: 'SKIP_WAITING' });
            }
          });
        });
      })
      .catch(() => {
        // Ignore registration issues on unsupported environments.
      });
  }

  function initPwaUi() {
    initOfflineMapPlaceholder();
    initInstallPrompt();
    if (!onlineState) {
      setOnlineState(false, { notify: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPwaUi, { once: true });
  } else {
    initPwaUi();
  }

  window.addEventListener('load', registerServiceWorker, { once: true });

  window.YBPWA = {
    isOnline: () => onlineState,
    isOffline: () => !onlineState,
    showToast,
    probeConnectivity,
    reportNetworkFailure,
  };
})();

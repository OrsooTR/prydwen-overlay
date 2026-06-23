const view = document.getElementById('view');
const dot = document.getElementById('dot');
const gameName = document.getElementById('game-name');
const gameSelect = document.getElementById('game-select');
const loading = document.getElementById('loading');

let baseUrl = 'https://www.prydwen.gg';
let games = [];
let currentGameId = null;
let autoDetect = true;

// ---- Navigazione ----------------------------------------------------------

function gameUrl(game) {
  return `${baseUrl}/${game.slug}/`;
}

// La <webview> accetta loadURL() solo dopo l'evento "dom-ready": se la chiamiamo
// prima (es. gioco gia' aperto all'avvio mentre la home sta ancora caricando)
// lancia un errore. Quindi riproviamo finche' non e' pronta, con fallback su src.
function navigateTo(url, attempt = 0) {
  try {
    const result = view.loadURL(url);
    if (result && typeof result.catch === 'function') {
      result.catch(() => scheduleRetry(url, attempt));
    }
  } catch {
    scheduleRetry(url, attempt);
  }
}

function scheduleRetry(url, attempt) {
  if (attempt >= 20) {
    try {
      view.setAttribute('src', url);
    } catch {
      /* niente da fare */
    }
    return;
  }
  setTimeout(() => navigateTo(url, attempt + 1), 150);
}

function setActiveGame(game, { navigate = true } = {}) {
  currentGameId = game ? game.id : null;
  if (game) {
    gameName.textContent = game.name;
    dot.style.background = game.color;
    dot.style.boxShadow = `0 0 8px ${game.color}`;
    dot.classList.remove('idle');
    gameSelect.value = game.id;
    if (navigate) navigateTo(gameUrl(game));
  } else {
    gameName.textContent = 'Prydwen';
    dot.classList.add('idle');
    gameSelect.value = '';
  }
}

// ---- Inizializzazione ------------------------------------------------------

async function init() {
  const data = await window.overlay.getInit();
  baseUrl = data.baseUrl;
  games = data.games || [];
  autoDetect = data.settings.autoDetect;

  // Popola il selettore manuale.
  gameSelect.innerHTML = '<option value="">— Seleziona gioco —</option>';
  for (const g of games) {
    const opt = document.createElement('option');
    opt.value = g.id;
    opt.textContent = g.name;
    gameSelect.appendChild(opt);
  }

  // Stato iniziale dei toggle.
  setToggle('btn-pin', data.settings.alwaysOnTop);
  setToggle('btn-auto', data.settings.autoDetect);
  document.getElementById('opacity').value = data.settings.opacity;

  // Selezione manuale -> disabilita auto-detect per non sovrascrivere.
  gameSelect.addEventListener('change', () => {
    const g = games.find((x) => x.id === gameSelect.value);
    if (g) {
      setActiveGame(g);
      setAutoDetect(false);
    }
  });

  // Applica il gioco gia' rilevato al momento dell'avvio (evita la race in cui
  // il detector emette prima che il renderer sia in ascolto).
  if (autoDetect && data.detected) {
    setActiveGame(data.detected);
  }

  // Rilevamento automatico dal main process.
  window.overlay.onGameDetected((game) => {
    if (!autoDetect) return;
    if (!game) {
      // Gioco chiuso: torna allo stato neutro senza cambiare pagina.
      setActiveGame(null, { navigate: false });
      return;
    }
    if (game.id === currentGameId) return;
    setActiveGame(game);
  });

  window.overlay.onClickThrough((v) => setToggle('btn-ghost', v));
  window.overlay.onAlwaysOnTop((v) => setToggle('btn-pin', v));
  window.overlay.onAutoDetect((v) => {
    autoDetect = v;
    setToggle('btn-auto', v);
  });
}

// ---- Toggle helpers --------------------------------------------------------

function setToggle(id, active) {
  document.getElementById(id).classList.toggle('active', !!active);
}

function setAutoDetect(value) {
  autoDetect = value;
  setToggle('btn-auto', value);
  window.overlay.setAutoDetect(value);
}

// ---- Pulsanti --------------------------------------------------------------

document.getElementById('btn-back').onclick = () => view.canGoBack() && view.goBack();
document.getElementById('btn-forward').onclick = () => view.canGoForward() && view.goForward();
document.getElementById('btn-reload').onclick = () => view.reload();
document.getElementById('btn-home').onclick = () => {
  setActiveGame(null);
  navigateTo(`${baseUrl}/`);
};

document.getElementById('btn-auto').onclick = () => setAutoDetect(!autoDetect);

document.getElementById('btn-pin').onclick = (e) => {
  const active = !e.currentTarget.classList.contains('active');
  setToggle('btn-pin', active);
  window.overlay.setAlwaysOnTop(active);
};

document.getElementById('btn-ghost').onclick = (e) => {
  const active = !e.currentTarget.classList.contains('active');
  window.overlay.setClickThrough(active);
};

document.getElementById('opacity').oninput = (e) =>
  window.overlay.setOpacity(parseFloat(e.target.value));

document.getElementById('btn-hide').onclick = () => window.overlay.hide();
document.getElementById('btn-close').onclick = () => window.overlay.quit();

// ---- Stato webview ---------------------------------------------------------

view.addEventListener('did-start-loading', () => loading.classList.remove('hidden'));
view.addEventListener('did-stop-loading', () => loading.classList.add('hidden'));
view.addEventListener('did-fail-load', () => loading.classList.add('hidden'));

// Apri i link esterni (non-prydwen) nel browser di sistema.
view.addEventListener('new-window', (e) => {
  e.preventDefault();
  window.overlay.openExternal(e.url);
});

// ---- Ridimensionamento manuale --------------------------------------------

const grip = document.getElementById('resize');
let resizing = false;
let startMouse = null;
let startBounds = null;

grip.addEventListener('mousedown', async (e) => {
  e.preventDefault();
  resizing = true;
  startMouse = { x: e.screenX, y: e.screenY };
  startBounds = await window.overlay.getBounds();
  // Evita che la webview "rubi" gli eventi del mouse durante il drag.
  view.style.pointerEvents = 'none';
});

window.addEventListener('mousemove', (e) => {
  if (!resizing || !startBounds) return;
  const dw = e.screenX - startMouse.x;
  const dh = e.screenY - startMouse.y;
  window.overlay.setSize({
    width: startBounds.width + dw,
    height: startBounds.height + dh
  });
});

window.addEventListener('mouseup', () => {
  if (!resizing) return;
  resizing = false;
  view.style.pointerEvents = '';
});

// ---- Notifica aggiornamenti ------------------------------------------------

const toast = document.getElementById('update-toast');
const toastText = document.getElementById('update-text');
const installBtn = document.getElementById('update-install');

function showToast(text, { showInstall = false } = {}) {
  toastText.textContent = text;
  installBtn.classList.toggle('hidden', !showInstall);
  toast.classList.remove('hidden');
}

window.overlay.onUpdateAvailable((version) =>
  showToast(`Nuova versione ${version} disponibile — scaricamento in corso…`)
);
window.overlay.onUpdateProgress((percent) => {
  if (!installBtn.classList.contains('hidden')) return; // gia' scaricato
  showToast(`Scaricamento aggiornamento… ${percent}%`);
});
window.overlay.onUpdateDownloaded((version) =>
  showToast(`Versione ${version} pronta all'installazione.`, { showInstall: true })
);

installBtn.onclick = () => window.overlay.installUpdate();
document.getElementById('update-dismiss').onclick = () =>
  toast.classList.add('hidden');

init();

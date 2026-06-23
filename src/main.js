const {
  app,
  BrowserWindow,
  globalShortcut,
  ipcMain,
  Tray,
  Menu,
  nativeImage,
  shell,
  screen
} = require('electron');
const path = require('path');
const fs = require('fs');
const { autoUpdater } = require('electron-updater');

const { BASE_URL, GAMES: DEFAULT_GAMES } = require('./games');
const { GameDetector } = require('./detector');
const { buildIcon } = require('./icon');

// ---- Stato e config -------------------------------------------------------

const userDir = app.getPath('userData');
const configPath = path.join(userDir, 'config.json');
const gamesPath = path.join(userDir, 'games.json');

const DEFAULT_CONFIG = {
  bounds: { width: 430, height: 680, x: null, y: null },
  opacity: 1,
  alwaysOnTop: true,
  autoDetect: true,
  toggleShortcut: 'CommandOrControl+Shift+P',
  clickThroughShortcut: 'CommandOrControl+Shift+O'
};

let config = { ...DEFAULT_CONFIG };
let games = DEFAULT_GAMES;
let win = null;
let tray = null;
let detector = null;
let clickThrough = false;
let lastDetected = null;

function readJsonSafe(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return fallback;
  }
}

function loadConfig() {
  config = { ...DEFAULT_CONFIG, ...readJsonSafe(configPath, {}) };
  config.bounds = { ...DEFAULT_CONFIG.bounds, ...(config.bounds || {}) };

  // games.json: copia il default al primo avvio, poi usa la versione utente.
  if (!fs.existsSync(gamesPath)) {
    try {
      fs.writeFileSync(gamesPath, JSON.stringify(DEFAULT_GAMES, null, 2), 'utf8');
    } catch {
      /* ignora: in caso useremo i default in memoria */
    }
  }
  const loaded = readJsonSafe(gamesPath, null);
  if (Array.isArray(loaded) && loaded.length) games = loaded;
}

let saveTimer = null;
function saveConfig() {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try {
      fs.writeFileSync(configPath, JSON.stringify(config, null, 2), 'utf8');
    } catch {
      /* ignora errori di scrittura */
    }
  }, 250);
}

// ---- Finestra overlay -----------------------------------------------------

function createWindow() {
  const b = config.bounds;
  const display = screen.getPrimaryDisplay().workArea;
  const width = b.width || 430;
  const height = b.height || 680;
  const x = b.x != null ? b.x : display.x + display.width - width - 24;
  const y = b.y != null ? b.y : display.y + 24;

  win = new BrowserWindow({
    width,
    height,
    x,
    y,
    minWidth: 320,
    minHeight: 360,
    frame: false,
    transparent: true,
    resizable: true,
    skipTaskbar: true,
    alwaysOnTop: config.alwaysOnTop,
    backgroundColor: '#00000000',
    icon: nativeImage.createFromBuffer(buildIcon(64)),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      webviewTag: true,
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  if (config.alwaysOnTop) win.setAlwaysOnTop(true, 'screen-saver');
  win.setOpacity(config.opacity);
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));

  // Persisti posizione/dimensione.
  const persistBounds = () => {
    if (!win) return;
    const cur = win.getBounds();
    config.bounds = { ...config.bounds, ...cur };
    saveConfig();
  };
  win.on('move', persistBounds);
  win.on('resize', persistBounds);

  // Nascondi invece di chiudere quando l'utente "chiude" la finestra.
  win.on('close', (e) => {
    if (!app.isQuitting) {
      e.preventDefault();
      win.hide();
    }
  });

  // Apri i link esterni (es. social) nel browser di sistema.
  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });
}

function toggleWindow() {
  if (!win) return;
  if (win.isVisible() && !win.isMinimized()) {
    win.hide();
  } else {
    win.show();
    win.focus();
  }
}

function setClickThrough(value) {
  clickThrough = value;
  if (!win) return;
  win.setIgnoreMouseEvents(value, { forward: true });
  win.webContents.send('state:click-through', value);
  if (tray) updateTrayMenu();
}

// ---- Tray -----------------------------------------------------------------

function updateTrayMenu() {
  if (!tray) return;
  const menu = Menu.buildFromTemplate([
    {
      label: 'Mostra / Nascondi',
      accelerator: config.toggleShortcut,
      click: toggleWindow
    },
    {
      label: 'Sempre in primo piano',
      type: 'checkbox',
      checked: config.alwaysOnTop,
      click: (item) => {
        config.alwaysOnTop = item.checked;
        if (win) win.setAlwaysOnTop(item.checked, 'screen-saver');
        saveConfig();
        if (win) win.webContents.send('state:always-on-top', item.checked);
      }
    },
    {
      label: 'Click-through (clicca attraverso)',
      type: 'checkbox',
      checked: clickThrough,
      click: (item) => setClickThrough(item.checked)
    },
    {
      label: 'Rilevamento automatico gioco',
      type: 'checkbox',
      checked: config.autoDetect,
      click: (item) => {
        config.autoDetect = item.checked;
        if (detector) detector.setEnabled(item.checked);
        saveConfig();
        if (win) win.webContents.send('state:auto-detect', item.checked);
      }
    },
    { type: 'separator' },
    {
      label: 'Modifica configurazione giochi…',
      click: () => shell.openPath(gamesPath)
    },
    {
      label: 'Controlla aggiornamenti',
      enabled: app.isPackaged,
      click: () => autoUpdater.checkForUpdates().catch(() => {})
    },
    { type: 'separator' },
    {
      label: 'Esci',
      click: () => {
        app.isQuitting = true;
        app.quit();
      }
    }
  ]);
  tray.setContextMenu(menu);
}

function createTray() {
  tray = new Tray(nativeImage.createFromBuffer(buildIcon(32)));
  tray.setToolTip('Prydwen Overlay');
  tray.on('click', toggleWindow);
  updateTrayMenu();
}

// ---- Rilevamento gioco ----------------------------------------------------

function createDetector() {
  detector = new GameDetector(games, 4000);
  detector.setEnabled(config.autoDetect);
  detector.on('change', (game) => {
    lastDetected = game || null;
    if (!win) return;
    win.webContents.send('game:detected', lastDetected);
  });
  detector.start();
}

// ---- Aggiornamenti automatici ---------------------------------------------

function sendToWin(channel, payload) {
  if (win && !win.isDestroyed()) win.webContents.send(channel, payload);
}

function setupAutoUpdater() {
  // L'auto-update funziona solo sull'app installata (non con `npm start`).
  if (!app.isPackaged) return;

  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;

  autoUpdater.on('update-available', (info) =>
    sendToWin('update:available', info.version)
  );
  autoUpdater.on('download-progress', (p) =>
    sendToWin('update:progress', Math.round(p.percent))
  );
  autoUpdater.on('update-downloaded', (info) =>
    sendToWin('update:downloaded', info.version)
  );
  autoUpdater.on('error', (err) =>
    sendToWin('update:error', String(err && err.message ? err.message : err))
  );

  const check = () => autoUpdater.checkForUpdates().catch(() => {});
  setTimeout(check, 5000); // primo controllo all'avvio
  setInterval(check, 30 * 60 * 1000); // poi ogni 30 minuti
}

// ---- Scorciatoie globali --------------------------------------------------

function registerShortcuts() {
  globalShortcut.unregisterAll();
  if (config.toggleShortcut) {
    globalShortcut.register(config.toggleShortcut, toggleWindow);
  }
  if (config.clickThroughShortcut) {
    globalShortcut.register(config.clickThroughShortcut, () =>
      setClickThrough(!clickThrough)
    );
  }
}

// ---- IPC ------------------------------------------------------------------

function registerIpc() {
  ipcMain.handle('app:get-init', () => ({
    games,
    baseUrl: BASE_URL,
    detected: lastDetected,
    settings: {
      opacity: config.opacity,
      alwaysOnTop: config.alwaysOnTop,
      autoDetect: config.autoDetect,
      toggleShortcut: config.toggleShortcut,
      clickThroughShortcut: config.clickThroughShortcut
    }
  }));

  ipcMain.on('app:set-opacity', (_e, value) => {
    config.opacity = Math.min(1, Math.max(0.25, Number(value) || 1));
    if (win) win.setOpacity(config.opacity);
    saveConfig();
  });

  ipcMain.on('app:set-always-on-top', (_e, value) => {
    config.alwaysOnTop = !!value;
    if (win) win.setAlwaysOnTop(config.alwaysOnTop, 'screen-saver');
    saveConfig();
    updateTrayMenu();
  });

  ipcMain.on('app:set-auto-detect', (_e, value) => {
    config.autoDetect = !!value;
    if (detector) detector.setEnabled(config.autoDetect);
    saveConfig();
    updateTrayMenu();
  });

  ipcMain.on('app:set-click-through', (_e, value) => setClickThrough(!!value));
  ipcMain.on('app:hide', toggleWindow);
  ipcMain.on('app:quit', () => {
    app.isQuitting = true;
    app.quit();
  });

  ipcMain.on('app:open-external', (_e, url) => {
    if (typeof url === 'string') shell.openExternal(url);
  });

  // Ridimensionamento manuale (finestra frameless).
  ipcMain.handle('win:get-bounds', () => (win ? win.getBounds() : null));
  ipcMain.on('win:set-size', (_e, { width, height }) => {
    if (!win) return;
    win.setSize(Math.max(320, Math.round(width)), Math.max(360, Math.round(height)));
  });

  // Aggiornamenti.
  ipcMain.on('update:install', () => {
    app.isQuitting = true;
    autoUpdater.quitAndInstall();
  });
  ipcMain.on('update:check', () => {
    if (app.isPackaged) autoUpdater.checkForUpdates().catch(() => {});
  });
}

// ---- Avvio ----------------------------------------------------------------

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (win) {
      win.show();
      win.focus();
    }
  });

  app.whenReady().then(() => {
    loadConfig();
    createWindow();
    createTray();
    createDetector();
    registerShortcuts();
    registerIpc();
    setupAutoUpdater();
  });
}

app.on('window-all-closed', (e) => {
  // Non uscire: l'app vive nel tray.
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
  if (detector) detector.stop();
});

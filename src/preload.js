const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('overlay', {
  getInit: () => ipcRenderer.invoke('app:get-init'),

  setOpacity: (v) => ipcRenderer.send('app:set-opacity', v),
  setAlwaysOnTop: (v) => ipcRenderer.send('app:set-always-on-top', v),
  setAutoDetect: (v) => ipcRenderer.send('app:set-auto-detect', v),
  setClickThrough: (v) => ipcRenderer.send('app:set-click-through', v),
  hide: () => ipcRenderer.send('app:hide'),
  quit: () => ipcRenderer.send('app:quit'),
  openExternal: (url) => ipcRenderer.send('app:open-external', url),

  getBounds: () => ipcRenderer.invoke('win:get-bounds'),
  setSize: (size) => ipcRenderer.send('win:set-size', size),

  // Eventi dal main process.
  onGameDetected: (cb) =>
    ipcRenderer.on('game:detected', (_e, game) => cb(game)),
  onClickThrough: (cb) =>
    ipcRenderer.on('state:click-through', (_e, v) => cb(v)),
  onAlwaysOnTop: (cb) =>
    ipcRenderer.on('state:always-on-top', (_e, v) => cb(v)),
  onAutoDetect: (cb) =>
    ipcRenderer.on('state:auto-detect', (_e, v) => cb(v)),

  // Aggiornamenti automatici.
  installUpdate: () => ipcRenderer.send('update:install'),
  checkUpdate: () => ipcRenderer.send('update:check'),
  onUpdateAvailable: (cb) =>
    ipcRenderer.on('update:available', (_e, v) => cb(v)),
  onUpdateProgress: (cb) =>
    ipcRenderer.on('update:progress', (_e, v) => cb(v)),
  onUpdateDownloaded: (cb) =>
    ipcRenderer.on('update:downloaded', (_e, v) => cb(v)),
  onUpdateError: (cb) =>
    ipcRenderer.on('update:error', (_e, v) => cb(v))
});
